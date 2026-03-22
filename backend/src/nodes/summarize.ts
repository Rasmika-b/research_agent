import { Ollama } from "@langchain/community/llms/ollama";
import { SearchResult } from "./search";

const llm = new Ollama({
  model: "qwen2:7b",
  baseUrl: "http://localhost:11434",
});

export interface Summary {
  overview: string;
  keyPoints: string[];
}

export async function summarizeContent(
  topic: string,
  results: SearchResult[]
): Promise<Summary> {
  const rawContent = results
    .map((r) => `Title: ${r.title}\nContent: ${r.snippet}`)
    .join("\n\n");

  if (!rawContent.trim()) {
    return {
      overview: "No content found for this topic.",
      keyPoints: [],
    };
  }

  const prompt = `You are a research assistant. Based on the following content about "${topic}", provide:
1. A clear 2-3 sentence overview
2. Exactly 5 key points as a numbered list

Content:
${rawContent}

Respond in this exact format:
OVERVIEW: [your overview here]
KEY POINTS:
1. [point 1]
2. [point 2]
3. [point 3]
4. [point 4]
5. [point 5]`;

  const response = await llm.call(prompt);

  const overviewMatch = response.match(/OVERVIEW:\s*(.+?)(?=KEY POINTS:|$)/s);
  const overview = overviewMatch
    ? overviewMatch[1].trim()
    : "Summary not available.";

  const keyPointsMatch = response.match(/KEY POINTS:\s*([\s\S]+)/);
  const keyPoints: string[] = [];

  if (keyPointsMatch) {
    const lines = keyPointsMatch[1].split("\n");
    for (const line of lines) {
      const cleaned = line.replace(/^\d+\.\s*/, "").trim();
      if (cleaned) keyPoints.push(cleaned);
    }
  }

  return { overview, keyPoints: keyPoints.slice(0, 5) };
}