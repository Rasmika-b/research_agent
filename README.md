# Research Summarizer Agent

A fully local agentic AI that searches the web, summarizes findings, and generates a structured research report. Built with LangGraph, React, TypeScript, and Ollama (no cloud APIs, no data leaving your machine).

![LangGraph](https://img.shields.io/badge/LangGraph-0.2-amber)
![React](https://img.shields.io/badge/React-TypeScript-blue)
![Ollama](https://img.shields.io/badge/Ollama-local-green)
![Python](https://img.shields.io/badge/Python-3.14-yellow)

---

## What it does

- Type any research topic in the UI
- The agent searches the web using DuckDuckGo
- Summarizes findings using a local LLM (qwen2:7b)
- Generates a clean structured report with key points and sources
- Every run is saved to a log file
- A separate Python evaluation script scores accuracy, coverage, quality and performance

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript (Vite) |
| Backend | Node.js + Express + TypeScript |
| Agent framework | LangGraph.js |
| LLM | Ollama — qwen2:7b |
| Web search | DuckDuckGo (free, no API key) |
| Evaluation | Python 3 — standalone eval script |

---

## Project structure
```
research_agent/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Express server
│   │   ├── graph.ts              # LangGraph — 3 node agent
│   │   └── nodes/
│   │       ├── search.ts         # Node 1 — DuckDuckGo search
│   │       ├── summarize.ts      # Node 2 — LLM summarization
│   │       └── report.ts         # Node 3 — report formatter
│   ├── logs/
│   │   └── results.json          # Auto-saved after every run
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── App.tsx               # Root layout
│   │   └── components/
│   │       ├── SearchBar.tsx     # Topic input
│   │       └── ReportCard.tsx    # Report display
│   └── package.json
├── eval/
│   ├── eval.py                   # Evaluation script
│   └── eval_results.csv          # Generated scores
├── .gitignore
└── README.md
```

---

## How LangGraph works here

The agent is a stateful graph with 3 nodes sharing a single `AgentState` object:
```
__start__ → search → summarize → buildReport → END
```

Each node reads from and writes to the shared state. LangGraph handles routing, state merging, and execution order automatically.

| Node | File | What it does |
|---|---|---|
| search | `nodes/search.ts` | Calls DuckDuckGo, returns raw results |
| summarize | `nodes/summarize.ts` | Calls qwen2:7b, extracts overview and key points |
| buildReport | `nodes/report.ts` | Formats final report object |

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [Ollama](https://ollama.com/) installed and running
- Python 3.8 or higher

---

## Setup and installation

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/research_agent.git
cd research_agent
```

### 2. Pull the required Ollama model
```bash
ollama pull qwen2:7b
```

### 3. Set up the backend
```bash
cd backend
npm install
npm run dev
```

### 4. Set up the frontend

Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```

### 5. Open the app

Visit **http://localhost:5173** in your browser.

---

## How to use

1. Type a research topic in the search bar and press Enter or click Research
2. Wait 30-60 seconds for the agent to search and summarize
3. View the report with overview, key points, sources, and timing stats
4. Run multiple topics to build up your log file
5. [See screenshots and results](results.md)

---

## Evaluation

The evaluation script runs separately from the app. It reads from `backend/logs/results.json` and scores every past run.
```bash
cd eval
python3 eval.py
```

This prints a full report in the terminal and saves scores to `eval/eval_results.csv`.

### Metrics measured

| Metric | How it works |
|---|---|
| Relevance | Keyword overlap between topic and summary |
| Coverage | Key point count + source count |
| Quality | Overview length, point count, detail level |
| Performance | Time per node — search, LLM, report |

---

## Differences from a simple LangChain chain

| Simple chain | LangGraph agent |
|---|---|
| Linear only | Graph with nodes and edges |
| Manual data passing | Shared state object |
| Hard to extend | Add nodes and edges easily |
| No branching | Supports conditional routing |
