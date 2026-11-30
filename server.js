
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.OPENAI_API_KEY) {
  console.error("OPENAI_API_KEY pa konfigire.");
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(express.json({ limit: "20kb" }));

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Sit sa a pa otorize."));
  }
}));

app.use("/api/", rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false
}));

app.get("/", (req, res) => {
  res.json({
    service: "Finley AI",
    status: "backend ap mache"
  });
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.post("/api/chat", async (req, res) => {
  const message = req.body?.message;

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({
      error: "Tanpri ekri yon kesyon."
    });
  }

  if (message.length > 6000) {
    return res.status(413).json({
      error: "Kesyon an twò long."
    });
  }

  try {
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.5",
      instructions:
        "Ou se Finley AI. Reponn klèman nan menm lang itilizatè a: kreyòl, fransè oswa anglè. Bay enfòmasyon presi. Si ou pa sèten, di sa. Pa envante repons.",
      input: message.trim(),
      max_output_tokens: 700
    });

    const reply = response.output_text?.trim();

    if (!reply) {
      return res.status(502).json({
        error: "IA a pa retounen yon repons."
      });
    }

    return res.json({ reply });

  } catch (error) {
    console.error("OpenAI error:", error?.status || error?.message);

    return res.status(500).json({
      error: "Finley AI pa kapab reponn kounye a."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("Finley AI backend ap mache sou pò " + PORT);
});
