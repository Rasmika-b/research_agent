import json
import os
import csv
from datetime import datetime

LOG_PATH = os.path.join(os.path.dirname(__file__), "../backend/logs/results.json")
CSV_PATH = os.path.join(os.path.dirname(__file__), "eval_results.csv")

# ─────────────────────────────────────────
# Load logs
# ─────────────────────────────────────────

def load_logs():
    with open(LOG_PATH, "r") as f:
        data = json.load(f)
    if not data:
        print("No results found in logs/results.json")
        print("Run a few searches in the UI first, then re-run eval.py")
        exit()
    return data

# ─────────────────────────────────────────
# Metric 1 — Relevance score
# ─────────────────────────────────────────

def score_relevance(topic: str, overview: str, key_points: list) -> float:
    topic_words = set(topic.lower().split())
    full_text = (overview + " " + " ".join(key_points)).lower()
    matches = sum(1 for word in topic_words if word in full_text)
    score = (matches / len(topic_words)) * 10 if topic_words else 0
    return round(min(score, 10), 1)

# ─────────────────────────────────────────
# Metric 2 — Coverage score
# ─────────────────────────────────────────

def score_coverage(report: dict, search_result_count: int) -> float:
    key_points = report.get("keyPoints", [])
    sources = report.get("sources", [])
    points_score = min(len(key_points) / 5, 1.0) * 5
    sources_score = min(search_result_count / 3, 1.0) * 5
    return round(points_score + sources_score, 1)

# ─────────────────────────────────────────
# Metric 3 — Performance
# ─────────────────────────────────────────

def score_performance(timings: dict) -> dict:
    total_ms = timings.get("totalMs", 0)
    search_ms = timings.get("searchMs", 0)
    summarize_ms = timings.get("summarizeMs", 0)
    report_ms = timings.get("reportMs", 0)

    if total_ms < 20000:
        rating = "Excellent"
    elif total_ms < 40000:
        rating = "Good"
    elif total_ms < 60000:
        rating = "Acceptable"
    else:
        rating = "Slow"

    return {
        "total_s": round(total_ms / 1000, 1),
        "search_s": round(search_ms / 1000, 1),
        "summarize_s": round(summarize_ms / 1000, 1),
        "report_s": round(report_ms / 1000, 3),
        "rating": rating,
        "bottleneck": "LLM summarization" if summarize_ms > search_ms else "Web search"
    }

# ─────────────────────────────────────────
# Metric 4 — Content quality
# ─────────────────────────────────────────

def score_quality(report: dict) -> dict:
    overview = report.get("overview", "")
    key_points = report.get("keyPoints", [])
    overview_words = len(overview.split())
    avg_point_words = (
        sum(len(p.split()) for p in key_points) / len(key_points)
        if key_points else 0
    )
    overview_ok = overview_words >= 30
    points_ok = len(key_points) >= 4
    detail_ok = avg_point_words >= 10
    score = sum([overview_ok, points_ok, detail_ok]) / 3 * 10
    return {
        "overview_word_count": overview_words,
        "key_point_count": len(key_points),
        "avg_words_per_point": round(avg_point_words, 1),
        "score": round(score, 1),
        "issues": [] if all([overview_ok, points_ok, detail_ok]) else
            (["Overview too short"] if not overview_ok else []) +
            (["Too few key points"] if not points_ok else []) +
            (["Key points lack detail"] if not detail_ok else [])
    }

# ─────────────────────────────────────────
# Save to CSV
# ─────────────────────────────────────────

def save_csv(rows: list):
    file_exists = os.path.exists(CSV_PATH)

    with open(CSV_PATH, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=[
            "run",
            "timestamp",
            "topic",
            "relevance_score",
            "coverage_score",
            "quality_score",
            "overview_word_count",
            "key_point_count",
            "avg_words_per_point",
            "sources_found",
            "search_time_s",
            "llm_time_s",
            "report_time_s",
            "total_time_s",
            "performance_rating",
            "bottleneck",
            "issues",
        ])
        writer.writeheader()
        writer.writerows(rows)

    print(f"\n  CSV saved → backend/logs/eval_results.csv")
    print(f"  {len(rows)} rows written")

# ─────────────────────────────────────────
# Print helpers
# ─────────────────────────────────────────

def bar(score, max_score=10, width=20):
    filled = int((score / max_score) * width)
    return "█" * filled + "░" * (width - filled)

def divider():
    print("─" * 60)

# ─────────────────────────────────────────
# Main eval runner
# ─────────────────────────────────────────

def run_eval():
    logs = load_logs()

    print()
    print("=" * 60)
    print("  Research Agent — Evaluation Report")
    print(f"  Generated : {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"  Runs      : {len(logs)}")
    print("=" * 60)

    all_relevance = []
    all_coverage = []
    all_quality = []
    all_total_s = []
    all_summarize_s = []
    csv_rows = []

    for i, entry in enumerate(logs):
        topic = entry.get("topic", "unknown")
        report = entry.get("report", {})
        timings = entry.get("timings", {})
        search_count = entry.get("searchResultCount", 0)
        timestamp = entry.get("timestamp", "")

        overview = report.get("overview", "")
        key_points = report.get("keyPoints", [])

        relevance = score_relevance(topic, overview, key_points)
        coverage = score_coverage(report, search_count)
        performance = score_performance(timings)
        quality = score_quality(report)

        all_relevance.append(relevance)
        all_coverage.append(coverage)
        all_quality.append(quality["score"])
        all_total_s.append(performance["total_s"])
        all_summarize_s.append(performance["summarize_s"])

        # Build CSV row
        csv_rows.append({
            "run": i + 1,
            "timestamp": timestamp[:19].replace("T", " ") if timestamp else "",
            "topic": topic,
            "relevance_score": relevance,
            "coverage_score": coverage,
            "quality_score": quality["score"],
            "overview_word_count": quality["overview_word_count"],
            "key_point_count": quality["key_point_count"],
            "avg_words_per_point": quality["avg_words_per_point"],
            "sources_found": search_count,
            "search_time_s": performance["search_s"],
            "llm_time_s": performance["summarize_s"],
            "report_time_s": performance["report_s"],
            "total_time_s": performance["total_s"],
            "performance_rating": performance["rating"],
            "bottleneck": performance["bottleneck"],
            "issues": "; ".join(quality["issues"]) if quality["issues"] else "none",
        })

        # Print run details
        print()
        divider()
        print(f"  Run {i+1}: \"{topic}\"")
        if timestamp:
            print(f"  Time : {timestamp[:19].replace('T', ' ')}")
        divider()
        print(f"\n  Relevance   {bar(relevance)}  {relevance}/10")
        print(f"  Coverage    {bar(coverage)}  {coverage}/10")
        print(f"  Quality     {bar(quality['score'])}  {quality['score']}/10")
        print(f"\n  Performance : {performance['total_s']}s  [{performance['rating']}]")
        print(f"    Search    : {performance['search_s']}s")
        print(f"    LLM       : {performance['summarize_s']}s  ← {performance['bottleneck']}")
        print(f"    Report    : {performance['report_s']}s")
        print(f"\n  Content     : {quality['overview_word_count']} word overview")
        print(f"              : {quality['key_point_count']} key points")
        print(f"              : {quality['avg_words_per_point']} avg words per point")
        print(f"              : {search_count} sources found")
        if quality["issues"]:
            print(f"\n  Issues      : {', '.join(quality['issues'])}")

    # Summary
    print()
    print("=" * 60)
    print("  Overall Summary")
    print("=" * 60)
    print(f"\n  Avg relevance   : {round(sum(all_relevance)/len(all_relevance), 1)}/10  {bar(sum(all_relevance)/len(all_relevance))}")
    print(f"  Avg coverage    : {round(sum(all_coverage)/len(all_coverage), 1)}/10  {bar(sum(all_coverage)/len(all_coverage))}")
    print(f"  Avg quality     : {round(sum(all_quality)/len(all_quality), 1)}/10  {bar(sum(all_quality)/len(all_quality))}")
    print(f"\n  Avg total time  : {round(sum(all_total_s)/len(all_total_s), 1)}s")
    print(f"  Avg LLM time    : {round(sum(all_summarize_s)/len(all_summarize_s), 1)}s")
    print(f"\n  Best topic      : \"{logs[all_relevance.index(max(all_relevance))]['topic']}\"  ({max(all_relevance)}/10)")
    print(f"  Fastest run     : \"{logs[all_total_s.index(min(all_total_s))]['topic']}\"  ({min(all_total_s)}s)")
    print(f"  Slowest run     : \"{logs[all_total_s.index(max(all_total_s))]['topic']}\"  ({max(all_total_s)}s)")
    print()
    print("=" * 60)

    # Save CSV
    save_csv(csv_rows)

if __name__ == "__main__":
    run_eval()