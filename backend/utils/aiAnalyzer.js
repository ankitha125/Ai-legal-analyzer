// utils/aiAnalyzer.js
const { CohereClient } = require("cohere-ai");
require("dotenv").config();

// Initialize Cohere client
const cohere = new CohereClient({
  token: process.env.COHERE_API_KEY,
});

/**
 * Split text into chunks for very large documents.
 * Each chunk ~3500 characters (~700 tokens)
 */
function splitTextIntoChunks(text, chunkSize = 3500) {
  const chunks = [];
  let start = 0;
  while (start < text.length) {
    chunks.push(text.slice(start, start + chunkSize));
    start += chunkSize;
  }
  return chunks;
}

/**
 * Analyze legal document text and extract summary + structured legal elements.
 */
async function analyzeDocumentText(text) {
  const baseStructure = {
    summary: "",
    legal_elements: {
      parties: [],
      execution_date: "",
      tenure: "",
      services_scope: "",
      fees_and_expenses: "",
      confidentiality_clause: "",
      intellectual_property_rights: "",
      termination_clause: "",
      dispute_resolution: "",
      governing_law: "",
    },
  };

  const systemPrompt = `
You are an expert legal document analyzer.
Your goal is to analyze a full legal document and produce:
1. A single unified summary (strictly 8–10 sentences, concise and professional).
2. A structured extraction of key legal elements.

Return ONLY JSON in this format:
{
  "summary": "8–10 sentence summary of the entire document.",
  "legal_elements": {
    "parties": [],
    "execution_date": "",
    "tenure": "",
    "services_scope": "",
    "fees_and_expenses": "",
    "confidentiality_clause": "",
    "intellectual_property_rights": "",
    "termination_clause": "",
    "dispute_resolution": "",
    "governing_law": ""
  }
}

If a field is not present, leave it empty or as an empty array.
`;

  try {
    let response;

    // ✅ Single call if document fits within token limit (~15k tokens)
    if (text.length <= 15000) {
      response = await cohere.chat({
        model: "command-a-03-2025",
        message: text,
        preamble: systemPrompt,
        maxTokens: 1200,
        temperature: 0.3,
        responseFormat: { type: "json_object" },
      });
    } else {
      // ⚙️ Large document fallback: split into chunks, merge summaries
      const chunks = splitTextIntoChunks(text);
      const aiPromises = chunks.map((chunk) =>
        cohere.chat({
          model: "command-a-03-2025",
          message: chunk,
          preamble: `
You are a legal document summarizer.
Summarize this section concisely (3–5 sentences) and extract any legal elements.
Return ONLY JSON in this format:
{
  "summary": "short summary of this section",
  "legal_elements": {}
}`,
          maxTokens: 800,
          temperature: 0.3,
          responseFormat: { type: "json_object" },
        })
      );

      const results = await Promise.all(aiPromises);

      let mergedText = "";
      for (const r of results) {
        const chunkData = JSON.parse(r.text.trim());
        mergedText += (chunkData.summary || "") + " ";

        // Merge any extracted elements
        for (const key of Object.keys(baseStructure.legal_elements)) {
          const val = chunkData.legal_elements?.[key];
          if (Array.isArray(val)) {
            baseStructure.legal_elements[key].push(...val);
          } else if (!baseStructure.legal_elements[key] && val) {
            baseStructure.legal_elements[key] = val;
          }
        }
      }

      // Deduplicate arrays
      for (const key of Object.keys(baseStructure.legal_elements)) {
        if (Array.isArray(baseStructure.legal_elements[key])) {
          baseStructure.legal_elements[key] = [
            ...new Set(baseStructure.legal_elements[key]),
          ].filter(Boolean);
        }
      }

      // 🧠 Generate final unified summary
      response = await cohere.chat({
        model: "command-a-03-2025",
        message: mergedText,
        preamble: systemPrompt,
        maxTokens: 800,
        temperature: 0.3,
        responseFormat: { type: "json_object" },
      });
    }

    const result = JSON.parse(response.text.trim());

    // 🧩 Flatten summary if returned as array
    if (Array.isArray(result.summary)) {
      result.summary = result.summary.join(" ");
    }

    // 🧠 Merge base legal structure with result
    const finalResult = {
      summary: result.summary || "",
      legal_elements: {
        ...baseStructure.legal_elements,
        ...result.legal_elements,
      },
    };

    return finalResult;
  } catch (err) {
    console.error("AI analysis error:", err);
    // Fallback: return extracted text if AI fails
    return { summary: text.slice(0, 2000), legal_elements: baseStructure.legal_elements };
  }
}

module.exports = { analyzeDocumentText, splitTextIntoChunks };
