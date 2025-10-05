const mongoose = require("mongoose");

const legalElementsSchema = new mongoose.Schema({
  parties: [String],
  execution_date: String,
  tenure: String,
  services_scope: String,
  fees_and_expenses: String,
  confidentiality_clause: String,
  intellectual_property_rights: String,
  termination_clause: String,
  dispute_resolution: String,
  governing_law: String,
});

const documentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fileName: { type: String, required: true },
    summary: { type: mongoose.Schema.Types.Mixed, default: "" }, // can be string or array
    legal_elements: legalElementsSchema,
    mimetype: String,
    size: Number,
    analysisTime: Number, // track how long AI took
  },
  { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);
