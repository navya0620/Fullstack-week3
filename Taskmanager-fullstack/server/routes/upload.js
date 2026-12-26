const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const protect = require("../middleware/auth");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true }); // create the folder if it does not exist

const allowedTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

// Where and under what name to save the file
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, unique + allowedTypes[file.mimetype]); // extension comes from the checked type, not the user's file name
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, file, cb) => {
    if (allowedTypes[file.mimetype]) return cb(null, true);
    cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed"));
  },
});

// POST /api/upload   (form-data, field name: "image")
router.post("/", protect, (req, res) => {
  upload.single("image")(req, res, (error) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "Image is too large (maximum 2 MB)" });
    }
    if (error) return res.status(400).json({ message: error.message });
    if (!req.file) return res.status(400).json({ message: "No image was uploaded" });

    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

module.exports = router;