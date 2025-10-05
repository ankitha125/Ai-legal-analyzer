const express = require("express");
const multer = require("multer");
const path = require("path");
const Document = require("../models/Document");
const { protect } = require("../middleware/authMiddleware");
const { analyzeDocumentText } = require("../utils/aiAnalyzer.js");
const fs = require("fs");
const router = express.Router();

// Configure storage
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, "uploads/");
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

// Upload endpoint
router.post("/upload", protect, upload.single("file"), async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const doc = await Document.create({
      user: req.user._id,
      filename: file.filename,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    });

    res.json({
      message: "File uploaded successfully",
      document: doc,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/my-documents", protect, async (req, res) => {
  try {
    const docs = await Document.find({ user: req.user._id }).sort({ uploadedAt: -1 });
    res.json(docs);
  } catch (error) {
    console.error("Fetch error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", protect, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);

    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Unauthorized" });

    // Delete file from uploads folder
    fs.unlinkSync(path.join(__dirname, "../uploads", doc.filename));

    // Delete from DB
    await doc.deleteOne();

    res.json({ message: "Document deleted successfully" });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/analyze/:id", protect, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);

    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Unauthorized" });

    const analysis = await analyzeDocumentText(doc.text); // call AI function
    res.json(analysis);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// 🔍 Search documents by keywords (party name, law, etc.)
router.get("/search", protect, async (req, res) => {
  try {
    const { q } = req.query;
    const regex = new RegExp(q, "i");

    const docs = await Document.find({
      user: req.user._id,
      $or: [
        { "legal_elements.parties": regex },
        { "legal_elements.governing_law": regex },
        { "summary": regex },
        { fileName: regex },
      ],
    }).sort({ createdAt: -1 });

    res.json(docs);
  } catch (err) {
    res.status(500).json({ message: "Search failed" });
  }
});


module.exports = router;
