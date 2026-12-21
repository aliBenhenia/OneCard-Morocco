import mongoose from "mongoose"

const g = globalThis as unknown as { _mongo?: Promise<typeof mongoose> }

export function connectDB() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error("MONGODB_URI is not set")
  if (!g._mongo) {
    g._mongo = mongoose.connect(uri, { dbName: process.env.MONGODB_DB || "onecard", serverSelectionTimeoutMS: 8000 })
    g._mongo.catch(() => { g._mongo = undefined })
  }
  return g._mongo
}
