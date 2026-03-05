const db = require("../config/db");
const { validationResult } = require("express-validator");

// CREATE
exports.createItem = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  const { title, description, category, location, date, contact } = req.body;

  try {
    await db.execute(
      "INSERT INTO items (title, description, category, location, date, contact) VALUES (?, ?, ?, ?, ?, ?)",
      [title, description, category, location, date, contact]
    );
    res.status(201).json({ message: "Item Created" });
  } catch (err) {
    res.status(500).json({ message: "Database Error" });
  }
};

// READ ALL
exports.getItems = async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM items ORDER BY created_at DESC");
    res.json(rows);
  } catch {
    res.status(500).json({ message: "Database Error" });
  }
};

// READ ONE
exports.getItemById = async (req, res) => {
  const id = req.params.id;
  const [rows] = await db.execute("SELECT * FROM items WHERE id = ?", [id]);

  if (rows.length === 0)
    return res.status(404).json({ message: "Item Not Found" });

  res.json(rows[0]);
};

// UPDATE STATUS
exports.updateItem = async (req, res) => {
  const id = req.params.id;
  const { status } = req.body;

  await db.execute("UPDATE items SET status = ? WHERE id = ?", [status, id]);

  res.json({ message: "Status Updated" });
};

// DELETE
exports.deleteItem = async (req, res) => {
  const id = req.params.id;
  await db.execute("DELETE FROM items WHERE id = ?", [id]);
  res.json({ message: "Item Deleted" });
};