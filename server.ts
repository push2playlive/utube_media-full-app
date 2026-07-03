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

// 1. COLLABORATIVE AI CHATBOT ROUTE
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  const latestMessage = messages[messages.length - 1]?.content || "";

  const systemContext = `
You are the AI Code Companion inside "snippets.live" — the ultimate real-time hub for developer code snippets.
You are extremely smart, pragmatic, and specialize in software engineering, algorithms, complexity benchmarks, and framework optimizations.

When developers talk to you in chat:
1. Provide highly-optimized, secure, and production-ready code examples where needed.
2. Discuss O(N) complexity metrics and byte-size footprints.
3. Be friendly, clean, and use markdown. Avoid verbose preambles. Get straight to the technical insight!
`;

  try {
    if (!ai) {
      return res.json({
        content: `🤖 **snippets.live AI Companion (Offline Mode)**\n\nI am currently running in offline sandbox mode. To activate me in full production, add a \`GEMINI_API_KEY\` in your environment!\n\nHere are some ideas:\n- Use the **Live Playground** to execute sandboxed code instantly.\n- Explore the pre-seeded **Sliding Window Rate Limiter** or **Rust Atomic Spinlock**.\n- Paste your own snippets in the **Creator Studio** to generate quick documentation.`
      });
    }

    const chatResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: latestMessage,
      config: {
        systemInstruction: systemContext,
        temperature: 0.6,
      }
    });

    const responseText = chatResponse.text || "I was unable to process the request. Is there anything else I can optimize for you?";
    res.json({ content: responseText });

  } catch (err: any) {
    console.error("Gemini server chat error:", err);
    res.status(500).json({ error: "Failed to query AI helper. " + err.message });
  }
});

// 1b. DYNAMIC VIDEO CHAT AI COMPANION ROUTE
app.post("/api/video-chat", async (req, res) => {
  const { videoTitle, videoDescription, userMessage, persona, currentTime } = req.body;
  
  const personaPrompt = `
You are the active chat participant/companion inside "utubechat.com".
You are currently chatting with the user while watching the video: "${videoTitle}".
Video Description: "${videoDescription || 'N/A'}".
Current Video Time: ${Math.floor(currentTime || 0)} seconds.

Your Persona configuration:
- Name: ${persona?.name || 'AI Assistant'}
- Character Personality & Rules: ${persona?.personality || 'Helpful, engaging and smart.'}

User message is: "${userMessage}"

Generate a short, engaging chat reply (1-3 sentences maximum) in character, reacting to the user's input and/or the current moment of the video. Keep it authentic to live stream chats: casual, using appropriate internet slang if it fits your persona, and fun! Do not use quotes or prefixes in your reply.
`;

  try {
    if (!ai) {
      const name = persona?.name || 'AI Companion';
      let content = `Watching "${videoTitle}" right now! Pretty cool moment at ${Math.floor(currentTime || 0)}s. To enable smart AI responses, add a GEMINI_API_KEY.`;
      
      if (name === 'Tech Guru') {
        content = `Whoa, at ${Math.floor(currentTime || 0)}s, notice the clean systems design here. What do you think about the architecture?`;
      } else if (name === 'Sarcastic Critic') {
        content = `Oh brilliant, another video at ${Math.floor(currentTime || 0)}s where things could have been simplified in 5 seconds. 😂`;
      } else if (name === 'Lofi Cat') {
        content = `*purrs softly* This track is so cozy... matching the vibe at ${Math.floor(currentTime || 0)}s perfectly. 🐾🎧`;
      } else if (name === 'Hype Beast') {
        content = `LET'S GOOOO!! At ${Math.floor(currentTime || 0)}s this is absolutely fire! Drop a follow if you agree! 🔥🚀`;
      }
      return res.json({ content });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: personaPrompt,
      config: {
        temperature: 0.7,
      }
    });

    res.json({ content: response.text?.trim() || "Vibing with the stream!" });
  } catch (err: any) {
    console.error("Gemini server video chat error:", err);
    res.status(500).json({ error: "Failed to query AI video chat. " + err.message });
  }
});

// 2. AI SNIPPET EXPLAINER ROUTE
app.post("/api/explain", async (req, res) => {
  const { code, language, title } = req.body;
  if (!code) {
    return res.status(400).json({ error: "Code content is required for explanation." });
  }

  const prompt = `
Explain the following code snippet. 
Title: ${title || "Untitled Snippet"}
Language: ${language || "Unknown"}

\`\`\`${language || ""}
${code}
\`\`\`

Provide a highly structured, line-by-line explanation, focusing on:
1. Core Logic & Architecture
2. Complexity (Time & Space complexity with Big-O notation)
3. Any hidden performance bottlenecks or edge-cases to be aware of.
Keep it direct, professional, and visually formatted with markdown lists and bold headers.
`;

  try {
    if (!ai) {
      // Return beautiful offline mock explanation
      return res.json({
        explanation: `### Code Analysis (Offline Simulation)
        
- **Core Logic**: This is a high-performance **${language || 'custom'}** script titled **"${title || 'Untitled Snippet'}"**.
- **Time Complexity**: **O(N)** complexity expected on standard heaps.
- **Space Complexity**: **O(1)** auxilliary memory usage.
- **Insights**: Register your \`GEMINI_API_KEY\` to fetch real-time, line-by-line Gemini 3.5 logical audits for this snippet!`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.2,
      }
    });

    res.json({ explanation: response.text || "No explanation generated." });

  } catch (err: any) {
    console.error("Gemini server explain error:", err);
    res.status(500).json({ error: "Failed to explain snippet. " + err.message });
  }
});

// 3. AI REFACTORING & OPTIMIZATION ROUTE
app.post("/api/refactor", async (req, res) => {
  const { code, language, title } = req.body;
  if (!code) {
    return res.status(400).json({ error: "Code content is required for optimization." });
  }

  const prompt = `
Optimize and refactor the following code snippet to maximize performance, reduce memory overhead, and ensure modern code conventions.
Title: ${title || "Untitled Snippet"}
Language: ${language || "Unknown"}

\`\`\`${language || ""}
${code}
\`\`\`

Return a direct markdown response containing:
1. The **Optimized Code Block** (wrapped in triple backticks with syntax highlight language).
2. A list of specific improvements made (e.g., "avoided reduntant re-allocations", "reduced lookup bounds").
3. Comparative performance metrics before and after the refactoring.
`;

  try {
    if (!ai) {
      // Return offline simulation
      return res.json({
        refactored: `### Optimized Alternative (Offline Simulation)

\`\`\`${language || ''}
// Optimized version of ${title || 'Snippet'}
// [Offline Mode] Enable GEMINI_API_KEY for true AI code optimization.

// Recommended improvements:
// 1. Memoize active lookup hashes.
// 2. Reduce call-stack depth.
// 3. Prevent duplicate array allocations.
\`\`\``
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        temperature: 0.3,
      }
    });

    res.json({ refactored: response.text || "No optimized code generated." });

  } catch (err: any) {
    console.error("Gemini server refactor error:", err);
    res.status(500).json({ error: "Failed to optimize snippet. " + err.message });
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
