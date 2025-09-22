const crypto = require("crypto");
const TempClientSignup = require("../models/TempClientSignup");
const TempFreelancerSignup = require("../models/TempFreelancerSignup");
const { sendVerificationEmail } = require("../utils/sendEmail");

exports.resendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body;

    // Find temp signup record by email
    const tempSignup = await TempClientSignup.findOne({ email });
    if (!tempSignup) {
      return res.status(404).json({ message: "Signup not found for this email" });
    }

    // Generate a new verification code
    const newCode = crypto.randomBytes(3).toString("hex"); // 6 hex characters
    const newExpiry = new Date(Date.now() + 3600000); // valid for 1 hour

    // Update the verification code and expiry time
    tempSignup.verificationCode = newCode;
    tempSignup.expiresAt = newExpiry;
    await tempSignup.save();

    // Send the new verification code via email
    await sendVerificationEmail(email, newCode);

    return res.json({ message: "New verification code sent successfully" });
  } catch (error) {
    console.error("Error in resendVerificationCode:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
