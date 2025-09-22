const express = require('express');
const { login, forgotPassword, resetPassword } = require('../controllers/authController');

const router = express.Router();
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.put('/updateProfile/:id', async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: 'Could not update profile.' });
  }
});
module.exports = router;
