import jwt from "jsonwebtoken"
import { NextResponse } from "next/server"
import { connectDB } from "./db"
import { User } from "./models"

function secret() {
  const s = process.env.JWT_SECRET
  if (!s) throw new Error("JWT_SECRET is not set")
  return s
}

export function signToken(userId: string) {
  return jwt.sign({ userId }, secret(), { expiresIn: "7d" })
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status })
}

export function fail(message: string, status = 400) {
  return json({ success: false, message }, status)
}

export async function currentUser(req: Request) {
  const header = req.headers.get("authorization") || ""
  if (!header.startsWith("Bearer ")) return null
  try {
    const { userId } = jwt.verify(header.slice(7), secret()) as { userId: string }
    await connectDB()
    return await User.findById(userId).select("-password").lean()
  } catch {
    return null
  }
}

export function publicUser(u: any) {
  return { id: String(u._id), _id: String(u._id), firstName: u.firstName, lastName: u.lastName, email: u.email, createdAt: u.createdAt }
}

export async function handle(fn: () => Promise<Response>) {
  try {
    return await fn()
  } catch (e) {
    console.error(e)
    return fail("Something went wrong on our side. Please try again.", 500)
  }
}
