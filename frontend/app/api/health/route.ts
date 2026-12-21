import { storageReady } from "@/lib/server/store"
import { json } from "@/lib/server/auth"

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error(`timeout after ${ms}ms`)), ms))])

export async function GET() {
  try {
    return json({ status: "ok", storage: await withTimeout(storageReady(), 8000) })
  } catch (e) {
    return json({ status: "error", detail: String((e as Error)?.message || e).slice(0, 300) }, 503)
  }
}
