import bcrypt from "bcryptjs"
import { connectDB } from "@/lib/server/db"
import { User } from "@/lib/server/models"
import { fail, handle, json, publicUser, signToken } from "@/lib/server/auth"

export async function POST(req: Request) {
  return handle(async () => {
    const { firstName, lastName, email, password, confirmPassword } = await req.json().catch(() => ({}))
    if (!firstName?.trim() || !lastName?.trim() || !email?.trim() || !password) return fail("Please fill in every field.")
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("That email address doesn't look right.")
    if (String(password).length < 8) return fail("Use at least 8 characters for your password.")
    if (confirmPassword !== undefined && password !== confirmPassword) return fail("The two passwords don't match.")
    await connectDB()
    if (await User.exists({ email: email.toLowerCase().trim() })) return fail("An account with this email already exists. Try logging in.", 409)
    const user = await User.create({ firstName, lastName, email, password: await bcrypt.hash(password, 10) })
    return json({ success: true, token: signToken(String(user._id)), user: publicUser(user) }, 201)
  })
}
