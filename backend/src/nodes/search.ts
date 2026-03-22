import axios from "axios";

export interface SearchResult {
  title: string;
  snippet: string;
  url: string;
}

export async function searchWeb(topic: string): Promise<SearchResult[]> {
  try {
    const response = await axios.get("https://api.duckduckgo.com/", {
      params: {
        q: topic,
        format: "json",
        no_html: 1,
        skip_disambig: 1,
      },
    });

    const data = response.data;
    const results: SearchResult[] = [];

    if (data.AbstractText) {
      results.push({
        title: data.Heading || topic,
        snippet: data.AbstractText,
        url: data.AbstractURL || "",
      });
    }

    if (data.RelatedTopics) {
      for (const item of data.RelatedTopics.slice(0, 5)) {
        if (item.Text && item.FirstURL) {
          results.push({
            title: item.Text.split(" - ")[0] || topic,
            snippet: item.Text,
            url: item.FirstURL,
          });
        }
      }
    }

    return results;
  } catch (error) {
    console.error("Search error:", error);
    return [];
  }
}