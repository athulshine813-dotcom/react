const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const app = express();

/* =========================
   MIDDLEWARE
========================= */
app.use(cors());
app.use(express.json());

/* =========================
   MYSQL CONNECTION
========================= */
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "1234",
  database: "subscription_tracker"
});

db.connect((err) => {
  if (err) {
    console.error("MySQL connection failed:", err);
    return;
  }
  console.log("MySQL connected successfully");
});

/* =========================
   ROUTES
========================= */

// Health check (important for debugging)
app.get("/", (req, res) => {
  res.send("API is running");
});

// Get all subscriptions
app.get("/subscriptions", (req, res) => {
  const sql = "SELECT * FROM subscriptions";

  db.query(sql, (err, results) => {
    if (err) {
      console.error("FETCH ERROR:", err);
      return res.status(500).send("Error fetching subscriptions");
    }
    res.json(results);
  });
});

// Add subscription
app.post("/subscriptions", (req, res) => {
  const { name, price, billing_cycle } = req.body;

  const sql =
    "INSERT INTO subscriptions (name, price, billing_cycle) VALUES (?, ?, ?)";

  db.query(sql, [name, price, billing_cycle], (err, result) => {
    if (err) {
      console.error("INSERT ERROR:", err);
      return res.status(500).send("Error adding subscription");
    }

    res.status(201).json({
      id: result.insertId,
      name,
      price,
      billing_cycle
    });
  });
});

// ✅ DELETE SUBSCRIPTION (WORKING VERSION)
app.delete("/subscriptions/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);

  if (!id) {
    return res.status(400).send("Invalid ID");
  }

  const sql = "DELETE FROM subscriptions WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("DELETE ERROR:", err);
      return res.status(500).send("Error deleting subscription");
    }

    if (result.affectedRows === 0) {
      return res.status(404).send("Subscription not found");
    }

    res.json({ success: true });
  });
});

/* =========================
   SERVER START
========================= */
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
