import { listOrders } from "@/lib/server/store"
import { currentUser, fail, handle, json } from "@/lib/server/auth"

// Demo store: each order has one simulated payment, so payments are read from orders.
export async function GET(req: Request) {
  return handle(async () => {
    const user = await currentUser(req)
    if (!user) return fail("Please log in again.", 401)
    const payments = (await listOrders(user.id)).map((o) => ({
      _id: o.orderId, orderId: o.orderId, amount: o.totalAmount, currency: o.currency || "MAD",
      status: o.status, paymentMethod: "demo", createdAt: o.createdAt,
    }))
    return json({ success: true, payments })
  })
}

export const dynamic = "force-dynamic"
