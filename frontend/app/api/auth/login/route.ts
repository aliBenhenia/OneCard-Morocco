import bcrypt from "bcryptjs"
import { findUserByEmail } from "@/lib/server/store"
import { fail, handle, json, publicUser, signToken } from "@/lib/server/auth"

export async function POST(req: Request) {
  return handle(async () => {
    const { email, password } = await req.json().catch(() => ({}))
    if (!email || !password) return fail("Enter your email and password.")
    const user = await findUserByEmail(String(email))
    if (!user || !(await bcrypt.compare(password, user.password))) return fail("Wrong email or password.", 401)
    return json({ success: true, token: await signToken(user), user: publicUser(user) })
  })
}

export const dynamic = "force-dynamic"
