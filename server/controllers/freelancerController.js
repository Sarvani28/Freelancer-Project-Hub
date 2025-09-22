const bcrypt = require('bcrypt');
const crypto = require('crypto');
const TempFreelancerSignup = require('../models/TempFreelancerSignup');
const Freelancer = require('../models/Freelancer');
const { sendVerificationEmail } = require('../utils/sendEmail');

// Signup - save temp with new verification code
exports.freelancerSignup = async (req, res) => {
  try {
    const { fullname, email, password, skills, bio, profile_picture } = req.body;

    if (await Freelancer.findOne({ email })) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationCode = crypto.randomBytes(3).toString('hex');
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour expiry

    await TempFreelancerSignup.findOneAndUpdate(
      { email },
      {
        fullname,
        email,
        passwordHash,
        skills: skills || [],
        bio: bio || '',
        profile_picture: profile_picture || '',
        verificationCode,
        expiresAt,
      },
      { upsert: true, new: true }
    );

    await sendVerificationEmail(email, verificationCode);

    res.json({ message: 'Verification email sent. Please verify to complete signup.' });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Resend verification code - update code & expiry only
exports.resendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body;

    const tempSignup = await TempFreelancerSignup.findOne({ email });
    if (!tempSignup) {
      return res.status(404).json({ message: 'Signup not found for this email' });
    }

    const newCode = crypto.randomBytes(3).toString('hex');
    const newExpiry = new Date(Date.now() + 3600000);

    await TempFreelancerSignup.updateOne(
      { email },
      { verificationCode: newCode, expiresAt: newExpiry }
    );

    await sendVerificationEmail(email, newCode);

    res.json({ message: 'New verification code sent successfully.' });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Verify code and create permanent freelancer account
exports.freelancerVerify = async (req, res) => {
  try {
    const { email, verificationCode } = req.body;

    const tempSignup = await TempFreelancerSignup.findOne({ email });
    if (!tempSignup) {
      return res.status(400).json({ message: 'Signup request not found.' });
    }

    if (tempSignup.verificationCode !== verificationCode) {
      return res.status(400).json({ message: 'Invalid verification code.' });
    }

    if (tempSignup.expiresAt < new Date()) {
      await TempFreelancerSignup.deleteOne({ email });
      return res.status(400).json({ message: 'Verification code expired.' });
    }

    const freelancer = new Freelancer({
      fullname: tempSignup.fullname,
      email: tempSignup.email,
      passwordHash: tempSignup.passwordHash,
      skills: tempSignup.skills,
      bio: tempSignup.bio,
      profile_picture: tempSignup.profile_picture,
      isVerified: true,
    });

    await freelancer.save();
    await TempFreelancerSignup.deleteOne({ email });

    res.json({ message: 'Account verified and created successfully.' });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
exports.profilePicUrl = async (req, res) => {
  try {
    const freelancer = await Freelancer.findById(req.params.id, "fullname profilePicUrl");
    if (!freelancer) return res.status(404).json({ message: "Not found" });
    res.json({
      id: freelancer._id,
      fullname: freelancer.fullname,
      profilePicUrl: freelancer.profilePicUrl || ""
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
exports.profileInfo=async (req, res) => {
  try {
    const freelancer = await Freelancer.findById(req.params.id);
    if (!freelancer) return res.status(404).json({ message: "Not found" });
    res.json({
      id: freelancer._id,
      fullname: freelancer.fullname,
      email: freelancer.email,
      profilePicUrl: freelancer.profilePicUrl || "",
      bio: freelancer.bio,
      skills: freelancer.skills || [],
      rating: freelancer.rating || 0,
      reviewCount: freelancer.reviewCount || 0,
      role: freelancer.role,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};