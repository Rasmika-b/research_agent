import { Annotation, StateGraph, END } from "@langchain/langgraph";
import { searchWeb, SearchResult } from "./nodes/search";
import { summarizeContent, Summary } from "./nodes/summarize";
import { buildReport, Report } from "./nodes/report";

const AgentState = Annotation.Root({
  inputTopic: Annotation<string>({
    reducer: (a, b) => b ?? a,
  }),
  rawResults: Annotation<SearchResult[]>({
    reducer: (a, b) => b ?? a,
    default: () => [],
  }),
  contentSummary: Annotation<Summary>({
    reducer: (a, b) => b ?? a,
    default: () => ({ overview: "", keyPoints: [] }),
  }),
  finalReport: Annotation<Report | null>({
    reducer: (a, b) => b ?? a,
    default: () => null,
  }),
  nodeTimings: Annotation<{
    searchMs: number;
    summarizeMs: number;
    reportMs: number;
    totalMs: number;
  }>({
    reducer: (a, b) => ({ ...a, ...b }),
    default: () => ({ searchMs: 0, summarizeMs: 0, reportMs: 0, totalMs: 0 }),
  }),
  startTime: Annotation<number>({
    reducer: (a, b) => b ?? a,
    default: () => Date.now(),
  }),
});

type AgentStateType = typeof AgentState.State;

async function searchNode(state: AgentStateType): Promise<Partial<AgentStateType>> {
  console.log("Node 1: Searching for", state.inputTopic);
  const t = Date.now();
  const rawResults = await searchWeb(state.inputTopic);
  return {
    rawResults,
    nodeTimings: { ...state.nodeTimings, searchMs: Date.now() - t },
  };
}

async function summarizeNode(state: AgentStateType): Promise<Partial<AgentStateType>> {
  console.log("Node 2: Summarizing content...");
  const t = Date.now();
  const contentSummary = await summarizeContent(state.inputTopic, state.rawResults);
  return {
    contentSummary,
    nodeTimings: { ...state.nodeTimings, summarizeMs: Date.now() - t },
  };
}

async function buildReportNode(state: AgentStateType): Promise<Partial<AgentStateType>> {
  console.log("Node 3: Building report...");
  const t = Date.now();
  const finalReport = buildReport(state.inputTopic, state.rawResults, state.contentSummary);
  const totalMs = Date.now() - state.startTime;
  return {
    finalReport,
    nodeTimings: { ...state.nodeTimings, reportMs: Date.now() - t, totalMs },
  };
}

export async function runResearchAgent(topic: string) {
  const graph = new StateGraph(AgentState)
    .addNode("search", searchNode)
    .addNode("summarize", summarizeNode)
    .addNode("buildReport", buildReportNode)
    .addEdge("__start__", "search")
    .addEdge("search", "summarize")
    .addEdge("summarize", "buildReport")
    .addEdge("buildReport", END);

  const app = graph.compile();

  const result = await app.invoke({
    inputTopic: topic,
    startTime: Date.now(),
  });

  return {
    topic: result.inputTopic,
    report: result.finalReport,
    timings: result.nodeTimings,
    searchResultCount: result.rawResults.length,
    timestamp: new Date().toISOString(),
  };
}