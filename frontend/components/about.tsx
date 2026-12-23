"use client"

import { motion } from "framer-motion"
import { Gift, ShoppingCart, UserPlus, ListChecks, Info } from "lucide-react"

const steps = [
  { icon: <Gift className="h-7 w-7" />, title: "Pick a card", text: "Gaming credit, streaming, shopping or mobile. Every price is in dirhams." },
  { icon: <ShoppingCart className="h-7 w-7" />, title: "Add it to your cart", text: "Your cart stays in this browser, so you can come back to it later." },
  { icon: <UserPlus className="h-7 w-7" />, title: "Create a free account", text: "Sign up with an email and password. It takes less than a minute." },
  { icon: <ListChecks className="h-7 w-7" />, title: "Check out and track it", text: "Place the order and find it, with its total and items, in your profile." },
]

export function AboutPage() {
  return (
    <section className="bg-[#1a1a1a] py-20 px-4" id="how-it-works">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">How OneCard works</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            One place to buy gift cards and game credits in Morocco, with prices in MAD and no bank card needed to browse.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              className="bg-[#2a2a2a] border border-gray-700 rounded-2xl p-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <div className="w-12 h-12 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center mb-4">{s.icon}</div>
              <p className="text-sm text-gray-500 mb-1">Step {i + 1}</p>
              <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{s.text}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 flex gap-3 items-start bg-blue-500/10 border border-blue-500/30 rounded-2xl p-5 text-blue-100">
          <Info className="h-5 w-5 shrink-0 mt-0.5" />
          <p className="text-sm leading-relaxed">
            OneCard is a portfolio project by Ali Benhenia (Next.js, API routes, JWT auth). The catalog, accounts and orders are real data saved
            on the server, but checkout is simulated: no card details are asked for, nothing is charged and no codes are sent.
          </p>
        </div>
      </div>
    </section>
  )
}
