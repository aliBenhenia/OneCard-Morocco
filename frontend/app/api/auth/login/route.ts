import bcrypt from "bcryptjs"
import { connectDB } from "@/lib/server/db"
import { User } from "@/lib/server/models"
import { fail, handle, json, publicUser, signToken } from "@/lib/server/auth"

export async function POST(req: Request) {
  return handle(async () => {
    const { email, password } = await req.json().catch(() => ({}))
    if (!email || !password) return fail("Enter your email and password.")
    await connectDB()
    const user: any = await User.findOne({ email: String(email).toLowerCase().trim() })
    if (!user || !(await bcrypt.compare(password, user.password))) return fail("Wrong email or password.", 401)
    return json({ success: true, token: signToken(String(user._id)), user: publicUser(user) })
  })
}
