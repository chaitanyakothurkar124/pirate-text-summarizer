import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;
const model = process.env.OPENAI_MODEL || "gpt-5.2";
const hasApiKey = Boolean(process.env.OPENAI_API_KEY);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const client = hasApiKey ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(__dirname));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    apiReady: hasApiKey,
    model
  });
});

app.post("/api/summarize", async (req, res) => {
  if (!client) {
    return res.status(503).json({
      error: "Server is running, but OPENAI_API_KEY is missing.",
      code: "MISSING_API_KEY"
    });
  }

  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const length = typeof req.body?.length === "string" ? req.body.length : "balanced";

  if (!text) {
    return res.status(400).json({ error: "Text is required." });
  }

  if (text.length < 40) {
    return res.status(400).json({ error: "Please provide at least 40 characters for a useful summary." });
  }

  const targetMap = {
    brief: "2-3 sentences",
    balanced: "4-6 sentences",
    detailed: "7-10 sentences"
  };
  const targetLength = targetMap[length] || targetMap.balanced;

  try {
    const response = await client.responses.create({
      model,
      input: [
        {
          role: "system",
          content:
            "You summarize text accurately. Keep key facts, names, dates, and actionable points. Do not invent details."
        },
        {
          role: "user",
          content:
            `Summarize the text below in ${targetLength}. Use clear plain English and keep it concise.\n\nText:\n${text}`
        }
      ]
    });

    const summary = (response.output_text || "").trim();

    if (!summary) {
      return res.status(502).json({ error: "Model returned an empty summary." });
    }

    return res.json({ summary });
  } catch (error) {
    const message = error?.message || "Unexpected OpenAI API error.";
    return res.status(500).json({ error: message });
  }
});

app.listen(port, () => {
  console.log(`Captain's server running at http://localhost:${port}`);
});
