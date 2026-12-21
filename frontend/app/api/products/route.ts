import { catalog } from "@/lib/catalog"
import { json } from "@/lib/server/auth"

export function GET() {
  return json({ success: true, data: catalog })
}

export const dynamic = "force-dynamic"
