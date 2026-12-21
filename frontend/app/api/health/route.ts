import { storageReady } from "@/lib/server/store"
import { json } from "@/lib/server/auth"

export async function GET() {
  try {
    return json({ status: "ok", storage: await storageReady() })
  } catch (e) {
    return json({ status: "error", detail: String((e as Error)?.message || e).slice(0, 200) }, 503)
  }
}

export const dynamic = "force-dynamic"
