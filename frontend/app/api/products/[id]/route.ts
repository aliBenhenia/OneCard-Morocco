import { findProduct } from "@/lib/catalog"
import { fail, json } from "@/lib/server/auth"

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const p = findProduct((await params).id)
  return p ? json({ success: true, data: p }) : fail("Product not found", 404)
}

export const dynamic = "force-dynamic"
