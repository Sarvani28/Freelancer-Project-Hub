const mongoose = require('mongoose');

const TempFreelancerSignupSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  skills: { type: [String], required: true },
  portfolio: { type: String, default: '' },  // optional field
  bio: { type: String, default: '' },        // optional field
  profile_picture: { type: String, default: '' }, // optional field (e.g., base64 string or URL)
  verificationCode: { type: String, required: true },
  expiresAt: { type: Date, required: true },
    role: { type: String, default: 'freelancer' },  // Add role field here

}, { timestamps: true });

module.exports = mongoose.model('TempFreelancerSignup', TempFreelancerSignupSchema);
