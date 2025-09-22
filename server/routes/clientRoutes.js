const express = require("express");
const clientController = require("../controllers/clientController");
const router = express.Router();
router.post("/signup", clientController.clientSignup);
router.post("/verify", clientController.clientVerify);
router.post("/resend-code", clientController.resendVerificationCode);
module.exports = router;
