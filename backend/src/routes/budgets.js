const express = require("express");
const Budget = require("../models/Budget");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

/**
 * Create or update budget
 */
router.post("/", authMiddleware, async (req, res) => {
  const { category, limit, month } = req.body;

  try {
    const budget = await Budget.findOneAndUpdate(
      { user: req.user.userId, category, month },
      { limit },
      { new: true, upsert: true }
    );

    res.json(budget);
  } catch (err) {
    console.error("BUDGET ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * Get budgets
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const budgets = await Budget.find({ user: req.user.userId });
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
