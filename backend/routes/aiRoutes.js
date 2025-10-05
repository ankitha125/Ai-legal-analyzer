// routes/aiRoutes.js
const express = require("express");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const Document = require("../models/Document");
const { protect } = require("../middleware/authMiddleware");
const extractText = require("../utils/extractText");
const { analyzeDocumentText } = require("../utils/aiAnalyzer");

const router = express.Router();

/**
 * @route   POST /api/ai/analyze/:id
 * @desc    Analyze a document using Cohere AI and save results
 * @access  Private
 */
router.post("/analyze/:id", protect, async (req, res) => {
  try {
    const docId = req.params.id.trim();

    if (!mongoose.Types.ObjectId.isValid(docId)) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    const doc = await Document.findById(docId);
    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    const filePath = path.join(__dirname, "../uploads", doc.filename);
    const text = await extractText(filePath, doc.mimetype);

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: "No readable text extracted from file" });
    }

    const startTime = Date.now();
    const analysis = await analyzeDocumentText(text);
    const endTime = Date.now();
    const analysisTime = ((endTime - startTime) / 1000).toFixed(2);

    // Save results to MongoDB
    doc.summary = analysis.summary;
    doc.legal_elements = analysis.legal_elements;
    doc.analysisTime = Number(analysisTime);
    await doc.save();

    // ✅ Save analysis JSON to backend/analysis folder
    const analysisDir = path.join(__dirname, "../analysis");
    if (!fs.existsSync(analysisDir)) fs.mkdirSync(analysisDir);
    const analysisFilePath = path.join(analysisDir, `${doc._id}.json`);
    fs.writeFileSync(analysisFilePath, JSON.stringify(analysis, null, 2));

    res.status(200).json({
      success: true,
      message: "Document analyzed successfully",
      analysisTime: `${analysisTime}s`,
      documentId: doc._id,
      data: {
        summary: analysis.summary,
        legal_elements: analysis.legal_elements,
      },
    });

  } catch (error) {
    console.error("⚠️ AI analysis error:", error.message);
    res.status(500).json({
      success: false,
      message: "AI analysis failed",
      error: error.message,
    });
  }
});

/**
 * @route   GET /api/ai/stats
 * @desc    Dashboard summary: total docs, avg time, recent activity
 * @access  Private
 */
router.get("/stats", protect, async (req, res) => {
  try {
    const totalDocs = await Document.countDocuments({ user: req.user._id });

    const avgAnalysisTime = await Document.aggregate([
      { $match: { user: req.user._id, analysisTime: { $exists: true } } },
      { $group: { _id: null, avg: { $avg: "$analysisTime" } } },
    ]);

    const latestDocs = await Document.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalDocs,
      avgAnalysisTime: avgAnalysisTime[0]?.avg?.toFixed(2) || "0",
      recent: latestDocs.map((d) => ({
        fileName: d.filename,
        analyzed: d.createdAt,
        timeTaken: d.analysisTime ? `${d.analysisTime}s` : "N/A",
      })),
    });
  } catch (err) {
    console.error("⚠️ Dashboard stats error:", err.message);
    res.status(500).json({ message: "Failed to load stats" });
  }
});

/**
 * @route   GET /api/ai/download/:id
 * @desc    Download the analysis JSON for a document
 * @access  Private
 */
router.get("/download/:id", protect, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const filePath = path.join(__dirname, "../analysis", `${doc._id}.json`);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "Analysis file not found" });
    }

    res.download(filePath, `${doc.filename}_analysis.json`);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
