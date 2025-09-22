const express = require("express");
const { resendVerificationCode } = require("../controllers/resendController");
const router = express.Router();

// Route to resend verification code, expects { email }
router.post("/freelancer/resend-code", resendVerificationCode);

module.exports = router;
