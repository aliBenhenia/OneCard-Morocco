import { storageReady } from "@/lib/server/store"
import { json } from "@/lib/server/auth"

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error(`timeout after ${ms}ms`)), ms))])

// Temporary diagnostics for the storage connection (no secrets are returned).
async function probe() {
  const raw = process.env.NETLIFY_BLOBS_CONTEXT || ""
  const g: any = (globalThis as any).netlifyBlobsContext
  let ctx: any = {}
  try {
    ctx = JSON.parse(Buffer.from(g || raw, "base64").toString())
  } catch {}
  const info: any = { source: g ? "global" : raw ? "env" : "none", fields: Object.keys(ctx) }
  if (ctx.edgeURL && ctx.siteID && ctx.token) {
    const url = new URL(`/${ctx.siteID}/site:onecard/probe`, ctx.edgeURL)
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 5000)
    try {
      const r = await fetch(url, { headers: { authorization: `Bearer ${ctx.token}` }, cache: "no-store", signal: ctrl.signal })
      info.edge = { status: r.status, body: (await r.text()).slice(0, 120) }
    } catch (e) {
      info.edge = { error: String((e as Error).message) }
    } finally {
      clearTimeout(t)
    }
  }
  return info
}

export async function GET() {
  try {
    return json({ status: "ok", storage: await withTimeout(storageReady(), 8000) })
  } catch (e) {
    return json({ status: "error", detail: String((e as Error)?.message || e).slice(0, 300), probe: await probe() }, 503)
  }
}

export const dynamic = "force-dynamic"
