import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { runResearchAgent } from "./graph";

const app = express();
app.use(cors());
app.use(express.json());

const LOGS_PATH = path.join(__dirname, "../logs/results.json");

function saveToLog(entry: object) {
  let logs = [];
  try {
    const raw = fs.readFileSync(LOGS_PATH, "utf-8");
    logs = JSON.parse(raw);
  } catch {
    logs = [];
  }
  logs.push(entry);
  fs.writeFileSync(LOGS_PATH, JSON.stringify(logs, null, 2));
}

app.post("/research", async (req, res) => {
  const { topic } = req.body;
  if (!topic) {
    return res.status(400).json({ error: "Topic is required" });
  }
  try {
    console.log("Starting research for:", topic);
    const result = await runResearchAgent(topic);
    saveToLog(result);
    res.json(result);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.listen(3002, () =>
  console.log("Research agent backend running on http://localhost:3002")
);