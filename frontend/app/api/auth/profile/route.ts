import { currentUser, fail, handle, json, publicUser } from "@/lib/server/auth"

export async function GET(req: Request) {
  return handle(async () => {
    const user = await currentUser(req)
    if (!user) return fail("Please log in again.", 401)
    return json({ success: true, user: publicUser(user) })
  })
}

export const dynamic = "force-dynamic"
