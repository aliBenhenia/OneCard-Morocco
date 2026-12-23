"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Check, Info, Loader2, Lock, ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/contexts/cart-context"
import api from "@/api"

const mad = (n: number) => `${n.toFixed(2)} MAD`

export default function PaymentPage() {
  const router = useRouter()
  const { state, dispatch } = useCart()
  const items = state.items || []
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [status, setStatus] = useState<"idle" | "processing" | "success">("idle")
  const [error, setError] = useState("")
  const [order, setOrder] = useState<{ orderId: string; totalAmount: number } | null>(null)

  useEffect(() => {
    setSignedIn(Boolean(localStorage.getItem("token")))
  }, [])

  const placeOrder = async () => {
    setError("")
    setStatus("processing")
    try {
      const res = await api.post(
        "/api/payment/process",
        { cartItems: items.map((i) => ({ id: i.id, quantity: i.quantity })) },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } },
      )
      setOrder({ orderId: res.data.orderId, totalAmount: res.data.totalAmount })
      dispatch({ type: "CLEAR_CART" })
      setStatus("success")
    } catch (err: any) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token")
        setSignedIn(false)
      }
      setError(err.response?.data?.message || "We couldn't place your order. Please try again.")
      setStatus("idle")
    }
  }

  if (status === "success" && order) {
    return (
      <div className="min-h-screen bg-[#1a1a1a] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md text-center bg-[#2a2a2a] border border-gray-700 rounded-2xl p-8">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center">
            <Check className="w-8 h-8 text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Order placed</h1>
          <p className="text-gray-400 mb-6">
            Order <span className="text-white font-mono">{order.orderId}</span> for {mad(order.totalAmount)} is saved to your account.
            This is a demo store, so no money was taken and no real code is sent.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild className="bg-amber-400 hover:bg-amber-300 text-black">
              <Link href="/profile">See my orders</Link>
            </Button>
            <Button asChild variant="outline" className="border-gray-600 text-white bg-transparent hover:bg-gray-800">
              <Link href="/products">Keep browsing</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a] px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => router.back()} className="flex items-center text-gray-400 hover:text-white mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </button>
        <h1 className="text-3xl font-bold text-white mb-8">Checkout</h1>

        {items.length === 0 ? (
          <div className="bg-[#2a2a2a] border border-gray-700 rounded-2xl p-10 text-center">
            <ShoppingBag className="w-10 h-10 text-gray-500 mx-auto mb-4" />
            <p className="text-white text-lg font-semibold mb-2">Your cart is empty</p>
            <p className="text-gray-400 mb-6">Add a gift card or game credit to check out.</p>
            <Button asChild className="bg-amber-400 hover:bg-amber-300 text-black">
              <Link href="/products">Browse products</Link>
            </Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-5 gap-8">
            <section className="lg:col-span-3 bg-[#2a2a2a] border border-gray-700 rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Your order</h2>
              <ul className="divide-y divide-gray-700">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center gap-4 py-4">
                    <img src={item.image || "/placeholder.svg"} alt="" className="w-16 h-16 rounded-lg object-cover bg-gray-800" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium truncate">{item.name}</p>
                      <p className="text-gray-400 text-sm">
                        {item.quantity} × {mad(item.price)}
                      </p>
                    </div>
                    <p className="text-white font-semibold">{mad(item.price * item.quantity)}</p>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="lg:col-span-2 bg-[#2a2a2a] border border-gray-700 rounded-2xl p-6 h-fit">
              <div className="flex justify-between text-gray-300 mb-2">
                <span>Subtotal</span>
                <span>{mad(total)}</span>
              </div>
              <div className="flex justify-between text-gray-300 mb-4">
                <span>Delivery</span>
                <span>Saved to your profile</span>
              </div>
              <div className="flex justify-between text-white text-xl font-bold border-t border-gray-700 pt-4 mb-6">
                <span>Total</span>
                <span>{mad(total)}</span>
              </div>

              <div className="flex gap-3 text-sm text-blue-200 bg-blue-500/10 border border-blue-500/30 rounded-xl p-3 mb-6">
                <Info className="w-5 h-5 shrink-0" />
                <p>Demo checkout: no card details are asked for and nothing is charged. Your order is saved so you can see it in your profile.</p>
              </div>

              {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

              {signedIn === false ? (
                <div className="space-y-3">
                  <p className="text-gray-300 text-sm">Log in or create a free account to place your order.</p>
                  <Button asChild className="w-full bg-amber-400 hover:bg-amber-300 text-black">
                    <Link href="/login">Log in</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full border-gray-600 text-white bg-transparent hover:bg-gray-800">
                    <Link href="/signup">Create an account</Link>
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={placeOrder}
                  disabled={status === "processing" || signedIn === null}
                  className="w-full h-12 bg-amber-400 hover:bg-amber-300 text-black text-base"
                >
                  {status === "processing" ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Placing order…
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 mr-2" /> Place demo order
                    </>
                  )}
                </Button>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}
