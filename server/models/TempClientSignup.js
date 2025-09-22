const mongoose = require("mongoose");

const TempClientSignupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // Changed from username to name
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    verificationCode: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    profile: { type: String, default: "", trim: true }, // profile image URL
    bio: { type: String, default: "", trim: true, maxlength: 300 },
    role: { type: String, enum: ["client"], default: "client", required: true },
    isVerified: { type: Boolean, default: false }, // added for completeness
  },
  { timestamps: true }
);

module.exports = mongoose.model("TempClientSignup", TempClientSignupSchema);
