const bcrypt = require("bcrypt");
const crypto = require("crypto");
const TempClientSignup = require("../models/TempClientSignup");
const Client = require("../models/Client");
const { sendVerificationEmail } = require("../utils/sendEmail");


// Signup controller for clients
exports.clientSignup = async (req, res) => {
  try {
    const { name, email, password, bio = "", profile = "" } = req.body;

    // Check if client already exists
    if (await Client.findOne({ email })) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Generate verification code (6-digit alphanumeric)
    const verificationCode = crypto.randomBytes(3).toString("hex");
    const expiresAt = new Date(Date.now() + 3600000); // expires in 1 hour

    // Save temp signup (upsert to handle retries)
    await TempClientSignup.findOneAndUpdate(
      { email },
      {
        name,
        email,
        passwordHash,
        bio,
        profile,
        role: "client", // fixed role
        verificationCode,
        expiresAt,
        isVerified: false,
      },
      { upsert: true, new: true }
    );

    // Send verification email
    await sendVerificationEmail(email, verificationCode);

    res.json({ message: `Verification email sent` });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Verify client email and create account permanently
exports.clientVerify = async (req, res) => {
  try {
    const { email, verificationCode } = req.body;

    const tempSignup = await TempClientSignup.findOne({ email, verificationCode });

    if (!tempSignup) {
      return res.status(400).json({ message: "Invalid email or verification code" });
    }
    if (tempSignup.verificationCode !== verificationCode) {
      return res.status(400).json({ message: 'Invalid verification code' });
    }
    if (tempSignup.expiresAt < new Date()) {
      await TempClientSignup.deleteOne({ _id: tempSignup._id });
      return res.status(400).json({ message: "Verification code expired" });
    }

    // Create client account
    const client = new Client({
      name: tempSignup.name,
      email: tempSignup.email,
      passwordHash: tempSignup.passwordHash,
      bio: tempSignup.bio,
      profile: tempSignup.profile,
      role: tempSignup.role || "client",
      isVerified: true,
    });
    await client.save();

    // Delete temp signup record
    await TempClientSignup.deleteOne({ _id: tempSignup._id });

    res.json({ message: `Account verified and created successfully.` });
  } catch (error) {
    console.error("Verification error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Resend verification code to email
exports.resendVerificationCode = async (req, res) => {
  try {
    const email = req.body.email;

    const tempSignup = await TempClientSignup.findOne({ email });

    if (!tempSignup) {
      return res.status(404).json({ message: "No pending signup found for this email" });
    }

    const newCode = crypto.randomBytes(3).toString('hex');
    const newExpiry = new Date(Date.now() + 3600000); // 1 hour validity

    await TempClientSignup.updateOne(
      { email },
      { verificationCode: newCode, expiresAt: newExpiry }
    );

    await sendVerificationEmail(email, newCode);

    return res.json({ message: "New verification code sent successfully" });

  } catch (error) {
    console.error("Resend verification error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Get client profile (assuming req.clientId from auth middleware)
exports.getClientProfile = async (req, res) => {
  try {
    const clientId = req.clientId; // from auth middleware
    const client = await Client.findById(clientId).select('profile');
    if (!client) return res.status(404).json({ message: "Client not found" });

    res.json({ profile: client.profile || null });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
