const express = require("express");
const router = express.Router();
const Transaction = require("../models/Transaction");
const auth = require("../middleware/auth");

/**
 * GET all transactions for logged-in user
 */
router.get("/", auth, async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user.userId
    }).sort({ createdAt: -1 });

    res.status(200).json(transactions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch transactions" });
  }
});

/**
 * CREATE transaction
 */
router.post("/", auth, async (req, res) => {
  try {
    const { title, amount, type } = req.body;

    if (!title || amount === undefined || !type) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const transaction = new Transaction({
      title,
      amount,
      type,
      user: req.user.userId
    });

    await transaction.save();

    res.status(201).json(transaction);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add transaction" });
  }
});

/**
 * UPDATE transaction
 */
router.put("/:id", auth, async (req, res) => {
  try {
    const { title, amount, type } = req.body;

    if (!title || amount === undefined || !type) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user.userId },
      { title, amount, type },
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    res.status(200).json(transaction);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update transaction" });
  }
});

/**
 * DELETE transaction
 */
router.delete("/:id", auth, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user.userId
    });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    await transaction.deleteOne();

    res.status(200).json({ message: "Transaction deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete transaction" });
  }
});

module.exports = router;
