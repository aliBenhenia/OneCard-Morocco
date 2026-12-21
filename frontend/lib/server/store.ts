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

async function blobs() {
  const { getStore } = await import("@netlify/blobs")
  // Next.js patches fetch and can cache or hold these calls: always go to the network.
  const noStoreFetch: typeof fetch = (input, init) => fetch(input, { ...init, cache: "no-store" })
  return getStore({ name: "onecard", fetch: noStoreFetch } as any)
}

// Netlify Blobs reads can lag a few seconds behind writes, so recent writes
// are also kept in memory for the life of the function instance.
const recent = new Map<string, unknown>()
async function readJSON<T>(key: string): Promise<T | null> {
  const s = await blobs()
  const v = (await s.get(key, { type: "json" })) as T | null
  return v ?? ((recent.get(key) as T) || null)
}
async function writeJSON(key: string, value: unknown) {
  recent.set(key, value)
  const s = await blobs()
  await s.setJSON(key, value)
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
