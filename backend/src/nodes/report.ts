import { SearchResult } from "./search";
import { Summary } from "./summarize";

export interface Report {
  topic: string;
  overview: string;
  keyPoints: string[];
  sources: { title: string; url: string }[];
  generatedAt: string;
}

export function buildReport(
  topic: string,
  results: SearchResult[],
  summary: Summary
): Report {
  const sources = results
    .filter((r) => r.url)
    .map((r) => ({ title: r.title, url: r.url }))
    .slice(0, 5);

  return {
    topic,
    overview: summary.overview,
    keyPoints: summary.keyPoints,
    sources,
    generatedAt: new Date().toISOString(),
  };
}