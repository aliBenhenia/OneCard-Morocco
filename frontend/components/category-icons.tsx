"use client"

import Link from "next/link"
import { Gamepad2, Music, ShoppingBag, Smartphone, Settings } from "lucide-react"
import { catalog } from "@/lib/catalog"

const STYLE: Record<string, { icon: typeof Gamepad2; color: string; hint: string }> = {
  Gaming: { icon: Gamepad2, color: "from-indigo-500 to-purple-600", hint: "PlayStation, Steam, Razer Gold" },
  Entertainment: { icon: Music, color: "from-pink-500 to-rose-500", hint: "Netflix, iTunes, Spotify" },
  Shopping: { icon: ShoppingBag, color: "from-amber-500 to-orange-500", hint: "Amazon gift cards" },
  Mobile: { icon: Smartphone, color: "from-green-500 to-emerald-600", hint: "Google Play, PUBG UC" },
  Services: { icon: Settings, color: "from-sky-500 to-blue-600", hint: "Discord Nitro" },
}

export function CategoryIcons() {
  const counts = catalog.reduce<Record<string, number>>((acc, p) => ((acc[p.category] = (acc[p.category] || 0) + 1), acc), {})

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
      <h2 className="text-2xl font-bold text-white mb-6">Shop by category</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {Object.entries(STYLE).map(([name, { icon: Icon, color, hint }]) => (
          <Link
            key={name}
            href={`/products?category=${encodeURIComponent(name)}`}
            className="group bg-[#2a2a2a] border border-gray-700 hover:border-gray-500 rounded-2xl p-5 transition-colors"
          >
            <span className={`w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-400 mb-3 group-hover:scale-105 transition-transform`}>
              <Icon className="h-6 w-6" />
            </span>
            <span className="block text-white font-semibold">{name}</span>
            <span className="block text-xs text-gray-400 mt-1">{hint}</span>
            <span className="block text-xs text-gray-500 mt-2">{counts[name] || 0} {counts[name] === 1 ? 'card' : 'cards'}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
