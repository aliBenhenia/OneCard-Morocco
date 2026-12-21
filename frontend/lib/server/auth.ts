import jwt from "jsonwebtoken"
import { NextResponse } from "next/server"
import { findUserById, jwtSecret, type UserRecord } from "./store"

export async function signToken(user: UserRecord) {
  const { id, firstName, lastName, email, createdAt } = user
  return jwt.sign({ userId: id, firstName, lastName, email, createdAt }, await jwtSecret(), { expiresIn: "7d" })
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
    const claims = jwt.verify(header.slice(7), await jwtSecret()) as any
    const stored = await findUserById(claims.userId)
    if (stored) return stored
    // A brand-new account may not be readable everywhere yet: trust the signed token.
    return claims.email
      ? { id: claims.userId, firstName: claims.firstName, lastName: claims.lastName, email: claims.email, password: "", createdAt: claims.createdAt }
      : null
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
