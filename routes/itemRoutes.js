const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { body, validationResult } = require("express-validator");

// ==========================
// Validation Rules
// ==========================
const itemValidation = [
  body("title").notEmpty().withMessage("Title is required").trim().escape(),
  body("description").notEmpty().withMessage("Description is required").trim().escape(),
  body("category").isIn(["Lost", "Found"]).withMessage("Category must be Lost or Found"),
  body("location").notEmpty().withMessage("Location is required").trim().escape(),
  body("date").isDate().withMessage("Valid date is required"),
  body("contact").notEmpty().withMessage("Contact information is required").trim().escape(),
];

const statusValidation = [
  body("status").isIn(["Active", "Claimed", "Resolved"]).withMessage("Invalid status value"),
];

// ==========================
// POST: Add new item
// ==========================
router.post("/", itemValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Validation failed", errors: errors.array() });
  }

  try {
    const { title, description, category, location, date, contact } = req.body;
    const [result] = await db.query(
      "INSERT INTO items (title, description, category, location, date, contact) VALUES (?, ?, ?, ?, ?, ?)",
      [title, description, category, location, date, contact]
    );
    res.status(201).json({ message: "Item added successfully", id: result.insertId });
  } catch (error) {
    console.error("Insert Error:", error);
    res.status(500).json({ message: "Database Error" });
  }
});

// ==========================
// GET: All items
// ==========================
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM items ORDER BY created_at DESC");
    res.json(rows);
  } catch (error) {
    console.error("Fetch Error:", error);
    res.status(500).json({ message: "Database Error" });
  }
});

// ==========================
// GET: Single item
// ==========================
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM items WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Item Not Found" });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Database Error" });
  }
});

// ==========================
// PUT: Update status
// ==========================
router.put("/:id", statusValidation, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: "Invalid status value", errors: errors.array() });
  }

  try {
    const { status } = req.body;
    await db.query("UPDATE items SET status = ? WHERE id = ?", [status, req.params.id]);
    res.json({ message: "Status Updated" });
  } catch (error) {
    res.status(500).json({ message: "Database Error" });
  }
});

// ==========================
// DELETE: Remove item
// ==========================
router.delete("/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM items WHERE id = ?", [req.params.id]);
    res.json({ message: "Item Deleted" });
  } catch (error) {
    res.status(500).json({ message: "Database Error" });
  }
});

module.exports = router;