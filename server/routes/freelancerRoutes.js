const express = require('express');
const {
  freelancerSignup,
  freelancerVerify,
  resendVerificationCode,
  profilePicUrl,
  profileInfo
} = require('../controllers/freelancerController');

const router = express.Router();

router.post('/signup', freelancerSignup);
router.post('/verify', freelancerVerify);
router.post('/resend-code', resendVerificationCode);
router.get('/profile/:id',profilePicUrl);
router.get('/profile-info/:id',profileInfo);
module.exports = router;
