"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LogOut, Menu, Search, ShoppingCart, User, X } from "lucide-react"
import { CartSheet } from "@/components/cart-sheet"
import { useCart } from "@/contexts/cart-context"
import { catalog } from "@/lib/catalog"
import api from "@/api"

type Profile = { firstName: string; lastName: string; email: string }

const LINKS = [
  { name: "Home", href: "/" },
  { name: "All cards", href: "/products" },
  { name: "How it works", href: "/#how-it-works" },
]

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { state } = useCart()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [query, setQuery] = useState("")
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  // Who is signed in (re-checked on every page change, e.g. after login)
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      setProfile(null)
      return
    }
    api
      .get("/api/auth/profile", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => setProfile(r.data.user))
      .catch(() => {
        localStorage.removeItem("token")
        setProfile(null)
      })
  }, [pathname])

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false)
    }
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [])

  useEffect(() => setMenuOpen(false), [pathname])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return catalog.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)).slice(0, 6)
  }, [query])

  const logout = () => {
    localStorage.removeItem("token")
    setProfile(null)
    router.push("/")
  }

  const search = (
    <div ref={searchRef} className="relative w-full">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setSearchOpen(true)
        }}
        onFocus={() => setSearchOpen(true)}
        placeholder="Search Steam, Netflix, PUBG…"
        className="w-full bg-[#2a2a2a] border border-gray-700 rounded-xl pl-10 pr-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
        aria-label="Search cards"
      />
      {searchOpen && query.trim() && (
        <div className="absolute z-50 mt-2 w-full bg-[#222] border border-gray-700 rounded-xl shadow-xl overflow-hidden">
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-400">No card matches “{query}”.</p>
          ) : (
            results.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                onClick={() => {
                  setSearchOpen(false)
                  setQuery("")
                }}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#2f2f2f]"
              >
                <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover bg-gray-800" />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm text-white truncate">{p.name}</span>
                  <span className="block text-xs text-gray-400">{p.category}</span>
                </span>
                <span className="text-sm font-semibold text-white">{p.price} MAD</span>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  )

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#1a1a1a]/95 backdrop-blur border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img src="/logo.png" alt="" className="w-8 h-8 rounded-lg object-contain" />
            <span className="text-white font-bold text-lg">OneCard</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-2">
            {LINKS.map((l) => (
              <Link
                key={l.name}
                href={l.href}
                className={`px-3 py-2 rounded-lg text-sm ${
                  pathname === l.href ? "text-white bg-[#2a2a2a]" : "text-gray-300 hover:text-white"
                }`}
              >
                {l.name}
              </Link>
            ))}
          </nav>

          <div className="hidden md:block flex-1 max-w-md ml-auto">{search}</div>

          <div className="flex items-center gap-2 ml-auto md:ml-0">
            <button
              onClick={() => setCartOpen(true)}
              className="relative p-2 rounded-lg text-gray-200 hover:bg-[#2a2a2a]"
              aria-label={`Cart, ${state.itemCount} items`}
            >
              <ShoppingCart className="h-5 w-5" />
              {state.itemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-amber-400 text-black text-xs flex items-center justify-center">
                  {state.itemCount}
                </span>
              )}
            </button>

            {profile ? (
              <div className="hidden md:flex items-center gap-1">
                <Link href="/profile" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-[#2a2a2a]">
                  <User className="h-4 w-4" /> {profile.firstName}
                </Link>
                <button onClick={logout} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-[#2a2a2a]" aria-label="Log out">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/login" className="px-3 py-2 text-sm text-gray-200 hover:text-white">
                  Log in
                </Link>
                <Link href="/signup" className="px-4 py-2 text-sm rounded-lg bg-amber-400 hover:bg-amber-300 text-black">
                  Sign up
                </Link>
              </div>
            )}

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-gray-200 hover:bg-[#2a2a2a]"
              aria-label="Menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-gray-800 px-4 py-4 space-y-3">
            {search}
            {LINKS.map((l) => (
              <Link key={l.name} href={l.href} className="block px-2 py-2 text-gray-200">
                {l.name}
              </Link>
            ))}
            {profile ? (
              <>
                <Link href="/profile" className="block px-2 py-2 text-gray-200">
                  My orders ({profile.firstName})
                </Link>
                <button onClick={logout} className="block px-2 py-2 text-gray-400">
                  Log out
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link href="/login" className="flex-1 text-center py-2 rounded-lg border border-gray-700 text-gray-200">
                  Log in
                </Link>
                <Link href="/signup" className="flex-1 text-center py-2 rounded-lg bg-amber-400 text-black">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <CartSheet isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  )
}
