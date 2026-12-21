import { connectDB } from "@/lib/server/db"
import { Order } from "@/lib/server/models"
import { currentUser, fail, handle, json } from "@/lib/server/auth"

// Demo store: each order has one simulated payment, so payments are read from orders.
export async function GET(req: Request) {
  return handle(async () => {
    const user: any = await currentUser(req)
    if (!user) return fail("Please log in again.", 401)
    await connectDB()
    const orders: any[] = await Order.find({ userId: user._id }).sort({ createdAt: -1 }).limit(100).lean()
    const payments = orders.map((o) => ({
      _id: String(o._id), orderId: o.orderId, amount: o.totalAmount, currency: o.currency || "MAD",
      status: o.status, paymentMethod: "demo", createdAt: o.createdAt,
    }))
    return json({ success: true, payments })
  })
}
