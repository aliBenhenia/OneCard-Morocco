import { connectDB } from "@/lib/server/db"
import { json } from "@/lib/server/auth"

export async function GET() {
  try {
    await connectDB()
    return json({ status: "ok", db: "connected" })
  } catch {
    return json({ status: "error", db: "unreachable" }, 503)
  }
}
