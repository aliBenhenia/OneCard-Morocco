import { randomBytes, randomUUID } from "crypto"
import { connectDB } from "./db"

/**
 * Where accounts and orders live.
 * - MONGODB_URI set (Vercel): MongoDB.
 * - Otherwise (Netlify): Netlify Blobs, which needs no setup or secret.
 */
export type UserRecord = { id: string; firstName: string; lastName: string; email: string; password: string; createdAt: string }
export type OrderRecord = {
  orderId: string
  userId: string
  items: { productId: number; name: string; price: number; quantity: number; image: string; category: string }[]
  subtotal: number
  totalAmount: number
  currency: string
  email: string
  status: string
  createdAt: string
}

const useMongo = () => Boolean(process.env.MONGODB_URI)

// Minimal Netlify Blobs client over the site store's HTTP endpoint.
// (The official client hung inside the Next.js runtime, so this talks to the same API directly.)
function blobsContext() {
  const raw = process.env.NETLIFY_BLOBS_CONTEXT || (globalThis as any).netlifyBlobsContext
  if (!raw) throw new Error("Netlify Blobs is not available here")
  return JSON.parse(Buffer.from(raw, "base64").toString()) as {
    edgeURL: string
    uncachedEdgeURL?: string
    token: string
    siteID: string
  }
}

async function blobRequest(method: "GET" | "PUT", key: string, body?: string) {
  const ctx = blobsContext()
  // Reads go to the uncached endpoint so a write is visible right away.
  const base = method === "GET" && ctx.uncachedEdgeURL ? ctx.uncachedEdgeURL : ctx.edgeURL
  const url = new URL(`/${ctx.siteID}/site:onecard/${key.split("/").map(encodeURIComponent).join("/")}`, base)
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 8000)
  try {
    const res = await fetch(url, {
      method,
      body,
      cache: "no-store",
      signal: ctrl.signal,
      headers: {
        authorization: `Bearer ${ctx.token}`,
        ...(method === "PUT" ? { "content-type": "application/json", "cache-control": "max-age=0, stale-while-revalidate=60" } : {}),
      },
    })
    if (method === "GET" && res.status === 404) return null
    if (!res.ok) throw new Error(`Blobs ${method} ${res.status}`)
    return method === "GET" ? await res.text() : ""
  } finally {
    clearTimeout(timer)
  }
}

// Keep recent writes in memory too, in case a read lands before the write has spread.
const recent = new Map<string, unknown>()
async function readJSON<T>(key: string): Promise<T | null> {
  const text = await blobRequest("GET", key)
  if (text) return JSON.parse(text) as T
  return (recent.get(key) as T) || null
}
async function writeJSON(key: string, value: unknown) {
  recent.set(key, value)
  await blobRequest("PUT", key, JSON.stringify(value))
}

async function mongo() {
  await connectDB()
  return import("./models")
}

const fromMongoUser = (u: any): UserRecord => ({
  id: String(u._id),
  firstName: u.firstName,
  lastName: u.lastName,
  email: u.email,
  password: u.password,
  createdAt: new Date(u.createdAt).toISOString(),
})

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const e = email.toLowerCase().trim()
  if (useMongo()) {
    const { User } = await mongo()
    const u = await User.findOne({ email: e }).lean()
    return u ? fromMongoUser(u) : null
  }
  const ref = await readJSON<{ id: string }>(`email/${e}`)
  return ref ? await readJSON<UserRecord>(`user/${ref.id}`) : null
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  if (useMongo()) {
    const { User } = await mongo()
    const u = await User.findById(id).lean().catch(() => null)
    return u ? fromMongoUser(u) : null
  }
  return readJSON<UserRecord>(`user/${id}`)
}

export async function createUser(data: Omit<UserRecord, "id" | "createdAt">): Promise<UserRecord> {
  const email = data.email.toLowerCase().trim()
  if (useMongo()) {
    const { User } = await mongo()
    return fromMongoUser(await User.create({ ...data, email }))
  }
  const user: UserRecord = { ...data, email, id: randomUUID(), createdAt: new Date().toISOString() }
  await writeJSON(`user/${user.id}`, user)
  await writeJSON(`email/${email}`, { id: user.id })
  return user
}

export async function createOrder(order: Omit<OrderRecord, "createdAt">): Promise<OrderRecord> {
  if (useMongo()) {
    const { Order } = await mongo()
    const o: any = await Order.create(order)
    return { ...order, createdAt: new Date(o.createdAt).toISOString() }
  }
  const full: OrderRecord = { ...order, createdAt: new Date().toISOString() }
  const list = (await readJSON<OrderRecord[]>(`orders/${order.userId}`)) ?? []
  await writeJSON(`orders/${order.userId}`, [full, ...list.filter((o) => o.orderId !== full.orderId)].slice(0, 200))
  return full
}

export async function listOrders(userId: string): Promise<OrderRecord[]> {
  if (useMongo()) {
    const { Order } = await mongo()
    const rows: any[] = await Order.find({ userId }).sort({ createdAt: -1 }).limit(100).lean()
    return rows.map((o) => ({ ...o, _id: String(o._id), userId: String(o.userId), createdAt: new Date(o.createdAt).toISOString() }))
  }
  return (await readJSON<OrderRecord[]>(`orders/${userId}`)) ?? []
}

let cachedSecret = ""

/** JWT secret: from the environment, or created once and kept in Netlify Blobs. */
export async function jwtSecret(): Promise<string> {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  if (useMongo()) throw new Error("JWT_SECRET is not set")
  if (cachedSecret) return cachedSecret
  const existing = await readJSON<{ value: string }>("config/jwt-secret")
  if (existing?.value) return (cachedSecret = existing.value)
  const created = randomBytes(48).toString("base64url")
  await writeJSON("config/jwt-secret", { value: created })
  return (cachedSecret = created)
}

export async function storageReady() {
  if (useMongo()) {
    await connectDB()
    return "mongodb"
  }
  await jwtSecret()
  return "netlify-blobs"
}
