const jwt = require('jsonwebtoken');

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });
};

const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

const generateResetToken = (email, role) => {
  return jwt.sign({ email, role }, process.env.JWT_SECRET, { expiresIn: '1h' });
};

const verifyResetToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

module.exports = {
  generateToken,
  verifyToken,
  generateResetToken,
  verifyResetToken,
};
