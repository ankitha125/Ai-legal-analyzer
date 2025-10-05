const express = require("express");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Protected dashboard route
router.get("/", protect, (req, res) => {
  res.json({
    message: `Welcome ${req.user.name}! This is your dashboard.`,
    email: req.user.email
  });
});

module.exports = router;
