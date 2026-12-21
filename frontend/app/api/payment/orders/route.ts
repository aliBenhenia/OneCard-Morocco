import { listOrders } from "@/lib/server/store"
import { currentUser, fail, handle, json } from "@/lib/server/auth"

export async function GET(req: Request) {
  return handle(async () => {
    const user = await currentUser(req)
    if (!user) return fail("Please log in again.", 401)
    return json({ success: true, orders: await listOrders(user.id) })
  })
}

export const dynamic = "force-dynamic"
