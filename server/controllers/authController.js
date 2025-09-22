const bcrypt = require('bcryptjs');
const Client = require('../models/Client');
const Freelancer = require('../models/Freelancer');
const { sendResetEmail } = require('../utils/sendEmail');
const { generateToken, verifyToken } = require('../utils/token');
exports.login = async (req, res) => {
  try {
    let { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ message: 'Email, password, and role are required' });
    }
    email = email.trim().toLowerCase();
    role = role.trim().toLowerCase();

    let user;
    if (role === 'client') {
      user = await Client.findOne({ email });
    } else if (role === 'freelancer') {
      user = await Freelancer.findOne({ email });
    } else {
      return res.status(400).json({ message: 'Invalid role' });
    }

    if (!user) {
      return res.status(404).json({ message: `User not found in ${role} database` });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    // Generate auth token
    const token = generateToken({ id: user._id, email: user.email, role });

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Search for user in clients first, then freelancers
    let user = await Client.findOne({ email: normalizedEmail });
    let role = 'client';

    if (!user) {
      user = await Freelancer.findOne({ email: normalizedEmail });
      role = 'freelancer';
    }

    if (!user) {
      return res.status(404).json({ message: 'User with this email does not exist' });
    }

    // Generate reset token
    const token = generateToken({ email: normalizedEmail, role });

    // Send reset email with token embedded in a reset link (e.g., frontend URL + token as query param)
    await sendResetEmail(normalizedEmail, token);

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    console.error('Forgot Password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    // Verify token and extract payload
    const payload = verifyToken(token);
    if (!payload) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    const { email, role } = payload;

    let user;
    if (role === 'client') {
      user = await Client.findOne({ email });
    } else {
      user = await Freelancer.findOne({ email });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    user.passwordHash = passwordHash;
    await user.save();

    res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    console.error('Reset Password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
