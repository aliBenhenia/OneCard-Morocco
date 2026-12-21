import mongoose, { Schema } from "mongoose"

const userSchema = new Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
  },
  { timestamps: true },
)

const orderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    orderId: { type: String, required: true, unique: true },
    items: [{ productId: Number, name: String, price: Number, quantity: Number, image: String, category: String }],
    subtotal: Number,
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: "MAD" },
    email: String,
    status: { type: String, default: "completed" },
  },
  { timestamps: true },
)

export const User = mongoose.models.User || mongoose.model("User", userSchema)
export const Order = mongoose.models.Order || mongoose.model("Order", orderSchema)
