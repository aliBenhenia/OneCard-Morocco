import { storageReady } from "@/lib/server/store"
import { json } from "@/lib/server/auth"

export async function GET() {
  try {
    return json({ status: "ok", storage: await storageReady() })
  } catch {
    return json({ status: "error", storage: "unreachable" }, 503)
  }
}
