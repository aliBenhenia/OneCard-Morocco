import { findProduct } from "@/lib/catalog"
import { createOrder } from "@/lib/server/store"
import { currentUser, fail, handle, json } from "@/lib/server/auth"

export async function POST(req: Request) {
  return handle(async () => {
    const user = await currentUser(req)
    if (!user) return fail("Please log in to place an order.", 401)
    const { cartItems } = await req.json().catch(() => ({}))
    if (!Array.isArray(cartItems) || cartItems.length === 0) return fail("Your cart is empty.")
    // Prices come from the catalog, never from the browser.
    const items = []
    for (const it of cartItems.slice(0, 50)) {
      const p = findProduct(it.id)
      const quantity = Math.min(20, Math.max(1, Math.floor(Number(it.quantity) || 1)))
      if (!p) return fail("One of the items is no longer available.")
      items.push({ productId: p.id, name: p.name, price: p.price, quantity, image: p.image, category: p.category })
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0)
    const order = await createOrder({
      userId: user.id,
      orderId: `OC-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 1000)}`,
      items,
      subtotal,
      totalAmount: subtotal,
      currency: "MAD",
      email: user.email,
      status: "completed",
    })
    return json({ success: true, orderId: order.orderId, totalAmount: order.totalAmount })
  })
}

export const dynamic = "force-dynamic"
