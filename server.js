// server.js
const express = require("express");
const dotenv = require("dotenv");
const helmet = require("helmet");
const compression = require("compression");
const xss = require("xss-clean");
const cors = require("cors");

dotenv.config();
const app = express();

// ==========================
// Middleware for Security & Performance
// ==========================
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(xss());

// ==========================
// Static folder
// ==========================
app.use(express.static("public"));

// ==========================
// Routes
// ==========================
app.use("/api/items", require("./routes/itemRoutes"));

// ==========================
// 404 handler
// ==========================
app.use((req, res) => {
  res.status(404).json({ message: "Page Not Found" });
});

// ==========================
// Error handler
// ==========================
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Server Error" });
});

// ==========================
// Server Start with Safe Port Fallback
// ==========================
const DEFAULT_PORT = 5001;

function startServer(port) {
  // Stop if port is invalid
  if (port > 65535) {
    console.error("No available ports! Exceeded 65535.");
    return;
  }

  const server = app.listen(port, () => {
    console.log(`Server running: http://localhost:${port}`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      console.warn(`Port ${port} in use, trying port ${port + 1}...`);
      startServer(port + 1); // increment safely
    } else {
      console.error(err);
    }
  });
}

// Convert env port to number safely
const PORT = Number(process.env.PORT) || DEFAULT_PORT;
startServer(PORT);