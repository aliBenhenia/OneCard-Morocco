import axios from "axios"

// The API lives in the same Next.js app (app/api), so requests stay on this domain.
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
})

export default api
