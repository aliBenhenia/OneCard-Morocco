import { connectDB } from "@/lib/server/db"
import { Order } from "@/lib/server/models"
import { currentUser, fail, handle, json } from "@/lib/server/auth"

export async function GET(req: Request) {
  return handle(async () => {
    const user: any = await currentUser(req)
    if (!user) return fail("Please log in again.", 401)
    await connectDB()
    const orders = await Order.find({ userId: user._id }).sort({ createdAt: -1 }).limit(100).lean()
    return json({ success: true, orders })
  })
}
