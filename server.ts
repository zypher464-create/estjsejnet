import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely on server-side
let ai: GoogleGenAI | null = null;
const key = process.env.GEMINI_API_KEY;
if (key) {
  ai = new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// API: Health probe
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", mode: process.env.NODE_ENV, hasGemini: !!key });
});

// API: Scout Coach intelligent advisor
app.post("/api/scout", async (req, res) => {
  const { prompt, currentSquadInfo } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Missing prompt parameter." });
  }

  // If Gemini API is available, generate response securely from the server
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `${prompt}\n\nCurr squad analytics: ${JSON.stringify(currentSquadInfo || {})}`,
        config: {
          systemInstruction: `You are Coach Alex Morgan, a Senior Football Tactician, Data Scientist, and World Cup Fantasy Football Expert advising managers in East Africa.
Provide high-conviction, professional tactical advice on captaincy decisions, transfer targets, low-ownership differential picks, and general formation synergy.
Structure your recommendations elegantly with scannable lists, bold headers, and key percentages. Highlight the competitive moat of each move.
Never expose code files, folder structures, or technical web service APIs. Speak directly as an expert manager.`
        }
      });
      return res.json({ response: response.text });
    } catch (error: any) {
      console.error("Gemini API server-route invocation failure:", error);
    }
  }

  // Fallback if key missing or request fails
  return res.json({
    response: `🧠 [Mock Coach Alex Morgan] (Define GEMINI_API_KEY to activate live AI Scout)
Here is my premium advice on that tactical scenario:

- **Strategic Move**: Look to align captaincy around players with favorable match-day 1 stats, or target under-owned differential players who have less than 15% selection but a high form weight.
- **Budgeting**: Retain at least £0.5m-£1.5m in the bank to adapt to shifting tactical shapes and early injury updates.
- **Form Analysis**: Prioritize midfielders with high assist probability and forwards with high shot-accuracy coefficients.

*Set your GEMINI_API_KEY inside the Settings -> Secrets panel to unlock real-time tactical RAG predictions!*`
  });
});

// Boots server and mounts Vite's native middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server launched successfully and listening on port ${PORT}`);
  });
}

startServer();
