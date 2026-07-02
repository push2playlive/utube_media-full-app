import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// AI CHATBOT ROUTE FOR GEMINI HELPER IN UTUBE MEDIA
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  const latestMessage = messages[messages.length - 1]?.content || "";

  const systemContext = `
You are the interactive AI Media Assistant embedded in "Utube Media".
A state-of-the-art, high-frequency video, music, and livestreaming portal.

Our characteristics:
1. Dynamic video loops running in 4K resolution at 60fps.
2. Vertical smart "Shorts" allowing 3D user double-tap hearts, slow-mo gestures (hold mouse), and coin giftings.
3. Integrated high-fidelity "Utube Music App" with scrolling synchronized lyrics.
4. Gifting system where users buy coins and send neon hearts or supernovas that float physically on streams.
5. 5-Tier Affiliate system offering scalable passive income nodes.

Please answer the user's queries in a friendly, concise, and futuristic manner. Offer specific recommendations of lists or channels. Encourage them to claim commissions or install the mobile PWA. Keep answers scannable and beautiful.
`;

  try {
    if (!ai) {
      // Elegant fallback response if api key is unconfigured
      return res.json({
        content: `🤖 **Utube Media AI Assistant (Offline Mode)**\n\nI am running in sandbox mode because your \`GEMINI_API_KEY\` is not registered yet. However, I can still guide you!\n\n- Try double-clicking to heart-splash a **Vertical Short** video.\n- Claim free affiliate commissions in the **Studio Dashboard**.\n- Explore synced music lyrics by playing *Midnight Drive* on the **Music App**!`
      });
    }

    const chatResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: latestMessage,
      config: {
        systemInstruction: systemContext,
        temperature: 0.7,
      }
    });

    const responseText = chatResponse.text || "I was unable to process the stream data. How else can I assist you?";
    res.json({ content: responseText });

  } catch (err: any) {
    console.error("Gemini server error:", err);
    res.status(500).json({ error: "Failed to query AI helper. " + err.message });
  }
});

// Serve health status
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Vite Server Setup / Asset Caching pipeline
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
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
    console.log(`Server fully active behind container proxy on http://localhost:${PORT}`);
  });
}

initServer().catch((e) => {
  console.error("Failed to bootstrap server dependencies:", e);
});
