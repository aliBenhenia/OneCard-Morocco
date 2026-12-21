export interface Product {
  id: number
  name: string
  price: number
  originalPrice?: number
  image: string
  category: string
  discount?: number
  isPopular?: boolean
  isNew?: boolean
  isFeatured?: boolean
}

export const catalog: Product[] = [
  {
    id: 1,
    name: "Amazon (US) Gift Card - USD 50",
    price: 195,
    originalPrice: 220,
    image: "/amazon-gift-card-orange.png",
    category: "Shopping",
    discount: 11,
    isPopular: true,
    isFeatured: true,
  },
  {
    id: 2,
    name: "Apple & iTunes Giftcard $100 (US Store)",
    price: 363,
    originalPrice: 400,
    image: "/itunes-gift-card-pink.png",
    category: "Entertainment",
    discount: 9,
    isPopular: true,
  },
  {
    id: 3,
    name: "Razer Gold - $100 (Global)",
    price: 355,
    originalPrice: 375,
    image: "/razer-gold-card.png",
    category: "Gaming",
    discount: 5,
    isFeatured: true,
  },
  {
    id: 4,
    name: "PlayStation Network $100 USD",
    price: 365,
    image: "/generic-game-store-gift-card.png",
    category: "Gaming",
    isNew: true,
  },
  {
    id: 5,
    name: "Google Play Gift Card $50",
    price: 185,
    image: "/google-play-gift-card.png",
    category: "Mobile",
    isNew: true,
    isPopular: true,
  },
  {
    id: 6,
    name: "Steam Wallet Code $100",
    price: 375,
    image: "/steam-wallet-card.png",
    category: "Gaming",
    isPopular: true,
    isFeatured: true,
  },
  {
    id: 7,
    name: "Netflix Gift Card $50",
    price: 195,
    image: "/netflix-gift-card.png",
    category: "Entertainment",
  },
  {
    id: 8,
    name: "Xbox Live Gold 12 Months",
    price: 299,
    image: "/generic-gaming-subscription-card.png",
    category: "Gaming",
    isNew: true,
  },
  {
    id: 9,
    name: "Spotify Premium Gift Card",
    price: 149,
    image: "/placeholder-aubap.png",
    category: "Entertainment",
    isNew: true,
  },
  {
    id: 10,
    name: "PUBG Mobile UC 8100",
    price: 299,
    image: "/generic-mobile-game-currency-card.png",
    category: "Mobile",
    isPopular: true,
  },
  {
    id: 11,
    name: "Fortnite V-Bucks 5000",
    price: 199,
    image: "/generic-game-currency-card.png",
    category: "Gaming",
    isPopular: true,
  },
  {
    id: 12,
    name: "Discord Nitro 1 Year",
    price: 399,
    image: "/placeholder-0mqxo.png",
    category: "Services",
    isFeatured: true,
  },
]


export const categories = ["All", ...Array.from(new Set(catalog.map((p) => p.category)))]

export function findProduct(id: string | number) {
  return catalog.find((p) => String(p.id) === String(id))
}

export function describe(p: Product) {
  return `A digital ${p.category.toLowerCase()} code for ${p.name}. In this demo store nothing is charged and no real code is sent: your order is saved to your account so you can see the full flow.`
}
