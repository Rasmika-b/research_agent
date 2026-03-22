interface Report {
  topic: string;
  overview: string;
  keyPoints: string[];
  sources: { title: string; url: string }[];
  generatedAt: string;
}

interface Props {
  topic: string;
  report: Report;
  timings: {
    searchMs: number;
    summarizeMs: number;
    reportMs: number;
    totalMs: number;
  };
  searchResultCount: number;
}

export default function ReportCard({ topic, report, timings, searchResultCount }: Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

      {/* Overview */}
      <div style={{
        background: "#fff", border: "0.5px solid #D3D1C7",
        borderRadius: 12, padding: "16px 20px",
      }}>
        <div style={{
          fontSize: 11, fontWeight: 500, letterSpacing: "0.08em",
          textTransform: "uppercase", color: "#854F0B", marginBottom: 8,
        }}>
          Research Report
        </div>
        <h2 style={{ fontSize: 17, fontWeight: 500, color: "#2C2C2A", marginBottom: 10 }}>
          {topic}
        </h2>
        <p style={{ fontSize: 13, color: "#444441", lineHeight: 1.7 }}>
          {report.overview}
        </p>
      </div>

      {/* Key points */}
      <div style={{
        background: "#fff", border: "0.5px solid #D3D1C7",
        borderRadius: 12, padding: "16px 20px",
      }}>
        <div style={{
          fontSize: 11, fontWeight: 500, letterSpacing: "0.08em",
          textTransform: "uppercase", color: "#854F0B", marginBottom: 14,
        }}>
          Key points
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {report.keyPoints.map((point, i) => (
            <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <div style={{
                minWidth: 22, height: 22, borderRadius: "50%",
                background: "#FAEEDA", border: "0.5px solid #FAC775",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 500, color: "#633806", flexShrink: 0,
              }}>
                {i + 1}
              </div>
              <p style={{ fontSize: 13, color: "#2C2C2A", lineHeight: 1.6, margin: 0 }}>
                {point}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))", gap: 10 }}>
        {[
          { label: "Sources found", value: searchResultCount },
          { label: "Search time", value: `${(timings.searchMs / 1000).toFixed(1)}s` },
          { label: "AI summary time", value: `${(timings.summarizeMs / 1000).toFixed(1)}s` },
          { label: "Total time", value: `${(timings.totalMs / 1000).toFixed(1)}s` },
        ].map((stat, i) => (
          <div key={i} style={{
            background: "#fff", border: "0.5px solid #D3D1C7",
            borderRadius: 10, padding: "12px 14px",
          }}>
            <div style={{ fontSize: 11, color: "#888780", marginBottom: 4 }}>{stat.label}</div>
            <div style={{ fontSize: 18, fontWeight: 500, color: "#2C2C2A" }}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Sources */}
      <div style={{
        background: "#fff", border: "0.5px solid #D3D1C7",
        borderRadius: 12, padding: "16px 20px",
      }}>
        <div style={{
          fontSize: 11, fontWeight: 500, letterSpacing: "0.08em",
          textTransform: "uppercase", color: "#888780", marginBottom: 12,
        }}>
          Sources
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {report.sources.map((source, i) => (
            <a key={i} href={source.url} target="_blank" rel="noreferrer" style={{
              fontSize: 12, color: "#854F0B", padding: "7px 12px",
              background: "#FAEEDA", borderRadius: 8,
              border: "0.5px solid #FAC775", display: "block",
              textDecoration: "none",
            }}>
              {source.title || source.url}
            </a>
          ))}
        </div>
      </div>

    </div>
  );
}