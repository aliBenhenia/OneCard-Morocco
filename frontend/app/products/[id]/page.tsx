"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Check, ChevronRight, Info, Mail, Minus, Plus, ShoppingCart, User, Zap } from "lucide-react"
import { useCart } from "@/contexts/cart-context"
import { catalog, describe, findProduct, type Product } from "@/lib/catalog"

const mad = (n: number) => `${n.toFixed(2)} MAD`

const HIGHLIGHTS = [
  { icon: Zap, text: "Order confirmed right after checkout" },
  { icon: User, text: "Every order saved in your profile" },
  { icon: Mail, text: "No bank card needed in this demo" },
  { icon: Check, text: "Price in dirhams, no extra fees" },
]

const STEPS = [
  "Add the card to your cart and choose how many you need.",
  "Log in or create a free account, then place the order.",
  "Open your profile to see the order, its items and its total.",
]

function ProductTile({ item }: { item: Product }) {
  return (
    <Link
      href={`/products/${item.id}`}
      className="block bg-[#2a2a2a] border border-gray-700 hover:border-gray-500 rounded-xl p-3 transition-colors group"
    >
      <div className="bg-gray-800 rounded-lg h-32 mb-3 overflow-hidden">
        <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
      </div>
      <h3 className="text-sm font-semibold text-white truncate group-hover:text-amber-400">{item.name}</h3>
      <p className="text-amber-400 font-bold text-sm mt-1">{mad(item.price)}</p>
    </Link>
  )
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { state, dispatch } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)
  const [recent, setRecent] = useState<Product[]>([])
  const product = findProduct(id)

  useEffect(() => {
    if (!product) return
    try {
      const seen: Product[] = JSON.parse(localStorage.getItem("recentlyViewed") || "[]")
      const valid = seen.filter((p) => p && findProduct(p.id) && p.id !== product.id)
      setRecent(valid.slice(0, 6))
      localStorage.setItem("recentlyViewed", JSON.stringify([product, ...valid].slice(0, 8)))
    } catch {
      setRecent([])
    }
  }, [product])

  if (!product) {
    return (
      <div className="min-h-[60vh] bg-[#1a1a1a] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-2xl font-bold text-white mb-2">This card isn&apos;t in the store</h1>
        <p className="text-gray-400 mb-6">It may have been removed. Have a look at the rest of the catalog.</p>
        <Link href="/products" className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black">
          Browse all cards
        </Link>
      </div>
    )
  }

  const inCart = state.items.find((i) => String(i.id) === String(product.id))?.quantity || 0
  const related = catalog
    .filter((p) => p.id !== product.id)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 6)

  const addToCart = () => {
    for (let i = 0; i < quantity; i++) {
      dispatch({
        type: "ADD_ITEM",
        payload: { id: String(product.id), name: product.name, price: product.price, image: product.image, category: product.category },
      })
    }
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <nav className="flex items-center gap-1 text-sm text-gray-400 mb-6">
          <Link href="/" className="hover:text-white">Home</Link>
          <ChevronRight className="h-4 w-4" />
          <Link href={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-white">
            {product.category}
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-200 truncate">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#2a2a2a] border border-gray-700 rounded-2xl overflow-hidden aspect-square flex items-center justify-center"
          >
            <img src={product.image} alt={product.name} className="w-full h-full object-contain p-6" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <span className="inline-block bg-blue-500/20 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full mb-3">
              {product.category}
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{product.name}</h1>

            <div className="flex items-baseline gap-3 mb-5">
              <span className="text-3xl font-bold">{mad(product.price)}</span>
              {product.originalPrice && (
                <>
                  <span className="text-lg text-gray-500 line-through">{mad(product.originalPrice)}</span>
                  <span className="text-sm font-semibold text-green-400">Save {mad(product.originalPrice - product.price)}</span>
                </>
              )}
            </div>

            <p className="text-gray-300 leading-relaxed mb-6">{describe(product)}</p>

            <ul className="grid sm:grid-cols-2 gap-3 mb-8">
              {HIGHLIGHTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2 text-sm text-gray-300">
                  <Icon className="h-4 w-4 text-amber-400 shrink-0" /> {text}
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 mb-4">
              <span className="text-sm text-gray-400">Quantity</span>
              <div className="flex items-center border border-gray-700 rounded-xl">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-gray-300 hover:text-white disabled:opacity-40"
                  disabled={quantity <= 1}
                  aria-label="Fewer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="p-3 text-gray-300 hover:text-white"
                  aria-label="More"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <span className="text-sm text-gray-400">{mad(product.price * quantity)}</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={addToCart}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-semibold"
              >
                {added ? <Check className="h-5 w-5" /> : <ShoppingCart className="h-5 w-5" />}
                {added ? "Added to cart" : "Add to cart"}
              </button>
              <button
                onClick={() => {
                  addToCart()
                  router.push("/payment")
                }}
                className="flex-1 py-3 rounded-xl border border-gray-600 hover:bg-[#2a2a2a] font-semibold"
              >
                Buy now
              </button>
            </div>
            {inCart > 0 && <p className="text-sm text-gray-400 mt-3">{inCart} already in your cart.</p>}

            <div className="mt-6 flex gap-3 text-sm text-blue-100 bg-blue-500/10 border border-blue-500/30 rounded-xl p-3">
              <Info className="h-5 w-5 shrink-0" />
              <p>OneCard is a demo store: orders are saved to your account, but nothing is charged and no real code is sent.</p>
            </div>
          </motion.div>
        </div>

        <section className="mt-14 bg-[#2a2a2a] border border-gray-700 rounded-2xl p-6">
          <h2 className="text-xl font-bold mb-4">How buying works</h2>
          <ol className="space-y-3">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-3 text-gray-300">
                <span className="w-7 h-7 rounded-full bg-amber-400 text-black text-sm font-semibold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14">
          <h2 className="text-2xl font-bold mb-6">You may also like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {related.map((p) => (
              <ProductTile key={p.id} item={p} />
            ))}
          </div>
        </section>

        {recent.length > 0 && (
          <section className="mt-14 mb-8">
            <h2 className="text-2xl font-bold mb-6">Recently viewed</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {recent.map((p) => (
                <ProductTile key={p.id} item={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
