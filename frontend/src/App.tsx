import { useState } from "react";
import axios from "axios";
import SearchBar from "./components/SearchBar";
import ReportCard from "./components/ReportCard";

interface ResearchResult {
  topic: string;
  report: {
    topic: string;
    overview: string;
    keyPoints: string[];
    sources: { title: string; url: string }[];
    generatedAt: string;
  };
  timings: {
    searchMs: number;
    summarizeMs: number;
    reportMs: number;
    totalMs: number;
  };
  searchResultCount: number;
  timestamp: string;
}

export default function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [error, setError] = useState("");

  const handleSearch = async (topic: string) => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const { data } = await axios.post("http://localhost:3002/research", { topic });
      setResult(data);
    } catch {
      setError("Something went wrong. Make sure the backend is running on port 3002.");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F1EFE8",
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "center",
      padding: "40px 24px",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "860px",
        borderRadius: 16,
        overflow: "hidden",
        border: "0.5px solid #D3D1C7",
        boxShadow: "0 4px 24px rgba(99,56,6,0.10)",
      }}>
        <SearchBar onSearch={handleSearch} loading={loading} />

        <div style={{ background: "#F1EFE8", padding: "24px 32px" }}>
          {!result && !loading && !error && (
            <div style={{
              textAlign: "center", padding: "60px 20px",
              color: "#B4B2A9", fontSize: 14,
            }}>
              Enter a topic above to generate a research report
            </div>
          )}

          {error && (
            <div style={{
              background: "#FAEEDA", border: "0.5px solid #FAC775",
              borderRadius: 10, padding: "16px 20px",
              color: "#633806", fontSize: 14,
            }}>
              {error}
            </div>
          )}

          {result && (
            <ReportCard
              topic={result.topic}
              report={result.report}
              timings={result.timings}
              searchResultCount={result.searchResultCount}
            />
          )}
        </div>
      </div>
    </div>
  );
}