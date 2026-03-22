import { useState } from "react";

interface Props {
  onSearch: (topic: string) => void;
  loading: boolean;
}

export default function SearchBar({ onSearch, loading }: Props) {
  const [topic, setTopic] = useState("");

  const handleSubmit = () => {
    if (!topic.trim() || loading) return;
    onSearch(topic.trim());
  };

  return (
    <div style={{ background: "#633806", padding: "24px 32px" }}>
      <div style={{
        fontSize: 11, fontWeight: 500, letterSpacing: "0.08em",
        textTransform: "uppercase", color: "#FAC775", marginBottom: 6,
      }}>
        Research Agent
      </div>
      <h1 style={{ color: "#FAEEDA", fontSize: 18, fontWeight: 500, marginBottom: 16 }}>
        What do you want to research?
      </h1>
      <div style={{ display: "flex", gap: 10 }}>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="e.g. black holes, climate change, quantum computing..."
          style={{
            flex: 1, padding: "10px 14px", borderRadius: 8,
            border: "1.5px solid #EF9F27", background: "#412402",
            color: "#FAEEDA", fontSize: 13, outline: "none", fontFamily: "inherit",
          }}
        />
        <button
          onClick={handleSubmit}
          disabled={loading || !topic.trim()}
          style={{
            background: loading ? "#BA7517" : "#854F0B",
            color: "#FAEEDA", border: "none", borderRadius: 8,
            padding: "10px 20px", fontSize: 13, fontWeight: 500,
            cursor: loading ? "not-allowed" : "pointer",
            whiteSpace: "nowrap", transition: "background 0.2s",
          }}
        >
          {loading ? "Researching..." : "Research"}
        </button>
      </div>
      {loading && (
        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", gap: 4 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{
                width: 6, height: 6, borderRadius: "50%", background: "#FAC775",
                animation: `bounce 1s ease-in-out ${i * 0.2}s infinite`,
              }} />
            ))}
          </div>
          <span style={{ color: "#FAC775", fontSize: 13 }}>
            Searching the web and summarizing with qwen2:7b...
          </span>
          <style>{`
            @keyframes bounce {
              0%,100%{opacity:0.3;transform:translateY(0)}
              50%{opacity:1;transform:translateY(-3px)}
            }
          `}</style>
        </div>
      )}
    </div>
  );
}