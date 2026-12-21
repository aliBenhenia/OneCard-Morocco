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
  // Strong reads only where Netlify provides an uncached endpoint; otherwise the default.
  const strong = Boolean(process.env.NETLIFY_BLOBS_CONTEXT && JSON.parse(Buffer.from(process.env.NETLIFY_BLOBS_CONTEXT, "base64").toString()).uncachedEdgeURL)
  return getStore(strong ? { name: "onecard", consistency: "strong" } : { name: "onecard" })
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
  const s = await blobs()
  const id = await s.get(`email/${e}`)
  return id ? ((await s.get(`user/${id}`, { type: "json" })) as UserRecord | null) : null
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  if (useMongo()) {
    const { User } = await mongo()
    const u = await User.findById(id).lean().catch(() => null)
    return u ? fromMongoUser(u) : null
  }
  const s = await blobs()
  return ((await s.get(`user/${id}`, { type: "json" })) as UserRecord | null) ?? null
}

export async function createUser(data: Omit<UserRecord, "id" | "createdAt">): Promise<UserRecord> {
  const email = data.email.toLowerCase().trim()
  if (useMongo()) {
    const { User } = await mongo()
    return fromMongoUser(await User.create({ ...data, email }))
  }
  const s = await blobs()
  const user: UserRecord = { ...data, email, id: randomUUID(), createdAt: new Date().toISOString() }
  await s.setJSON(`user/${user.id}`, user)
  await s.set(`email/${email}`, user.id)
  return user
}

export async function createOrder(order: Omit<OrderRecord, "createdAt">): Promise<OrderRecord> {
  if (useMongo()) {
    const { Order } = await mongo()
    const o: any = await Order.create(order)
    return { ...order, createdAt: new Date(o.createdAt).toISOString() }
  }
  const s = await blobs()
  const full: OrderRecord = { ...order, createdAt: new Date().toISOString() }
  const list = ((await s.get(`orders/${order.userId}`, { type: "json" })) as OrderRecord[] | null) ?? []
  await s.setJSON(`orders/${order.userId}`, [full, ...list].slice(0, 200))
  return full
}

export async function listOrders(userId: string): Promise<OrderRecord[]> {
  if (useMongo()) {
    const { Order } = await mongo()
    const rows: any[] = await Order.find({ userId }).sort({ createdAt: -1 }).limit(100).lean()
    return rows.map((o) => ({ ...o, _id: String(o._id), userId: String(o.userId), createdAt: new Date(o.createdAt).toISOString() }))
  }
  const s = await blobs()
  return ((await s.get(`orders/${userId}`, { type: "json" })) as OrderRecord[] | null) ?? []
}

/** JWT secret: from the environment, or created once and kept in Netlify Blobs. */
export async function jwtSecret(): Promise<string> {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  if (useMongo()) throw new Error("JWT_SECRET is not set")
  const s = await blobs()
  const existing = await s.get("config/jwt-secret")
  if (existing) return existing
  const created = randomBytes(48).toString("base64url")
  await s.set("config/jwt-secret", created)
  return created
}

export async function storageReady() {
  if (useMongo()) {
    await connectDB()
    return "mongodb"
  }
  const s = await blobs()
  await s.get("config/jwt-secret")
  return "netlify-blobs"
}
