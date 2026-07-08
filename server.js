require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const notesRoutes = require("./routes/notes");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/notesApp";

// Middleware
app.use(cors());
app.use(express.json()); // parse JSON request bodies

// Serve the frontend (static files) from the "public" folder
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.use("/api/notes", notesRoutes);

// Fallback: send index.html for any non-API route (simple single-page app)
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Connect to MongoDB, then start the server
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });
