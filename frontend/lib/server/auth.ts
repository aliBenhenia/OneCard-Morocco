import jwt from "jsonwebtoken"
import { NextResponse } from "next/server"
import { findUserById, jwtSecret, type UserRecord } from "./store"

export async function signToken(userId: string) {
  return jwt.sign({ userId }, await jwtSecret(), { expiresIn: "7d" })
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status })
}

export function fail(message: string, status = 400) {
  return json({ success: false, message }, status)
}

export async function currentUser(req: Request): Promise<UserRecord | null> {
  const header = req.headers.get("authorization") || ""
  if (!header.startsWith("Bearer ")) return null
  try {
    const { userId } = jwt.verify(header.slice(7), await jwtSecret()) as { userId: string }
    return await findUserById(userId)
  } catch {
    return null
  }
}

export function publicUser(u: UserRecord) {
  return { id: u.id, _id: u.id, firstName: u.firstName, lastName: u.lastName, email: u.email, createdAt: u.createdAt }
}

export async function handle(fn: () => Promise<Response>) {
  try {
    return await fn()
  } catch (e) {
    console.error(e)
    return fail("Something went wrong on our side. Please try again.", 500)
  }
}
