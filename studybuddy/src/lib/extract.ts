import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import { YoutubeTranscript } from "youtube-transcript";
import type { ExtractResult } from "./types";

const MAX_CHARS = 120_000;

function truncate(text: string): { text: string; warning?: string } {
  if (text.length <= MAX_CHARS) return { text };
  return {
    text: text.slice(0, MAX_CHARS),
    warning: `Source was long and got truncated to the first ${MAX_CHARS.toLocaleString()} characters.`,
  };
}

export async function extractFromFile(file: File): Promise<ExtractResult> {
  const name = file.name || "uploaded file";
  const lower = name.toLowerCase();
  const buffer = Buffer.from(await file.arrayBuffer());

  let raw: string;

  if (lower.endsWith(".pdf") || file.type === "application/pdf") {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      raw = result.text;
    } finally {
      await parser.destroy();
    }
  } else if (
    lower.endsWith(".docx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    raw = result.value;
  } else if (
    lower.endsWith(".txt") ||
    lower.endsWith(".md") ||
    file.type.startsWith("text/")
  ) {
    raw = buffer.toString("utf-8");
  } else {
    throw new Error(
      `Unsupported file type for "${name}". Upload a .pdf, .docx, .txt, or .md file.`
    );
  }

  const cleaned = raw.replace(/\r\n/g, "\n").trim();
  if (!cleaned) {
    throw new Error(
      `Couldn't find any readable text in "${name}". Scanned/image-only PDFs aren't supported yet.`
    );
  }

  const { text, warning } = truncate(cleaned);
  return { text, sourceTitle: name, sourceKind: "file", warning };
}

export function extractFromPastedText(
  text: string,
  title?: string
): ExtractResult {
  const cleaned = text.replace(/\r\n/g, "\n").trim();
  if (!cleaned) {
    throw new Error("Pasted notes are empty.");
  }
  const { text: truncated, warning } = truncate(cleaned);
  return {
    text: truncated,
    sourceTitle: title?.trim() || "Pasted notes",
    sourceKind: "paste",
    warning,
  };
}

function parseYoutubeVideoId(input: string): string {
  const trimmed = input.trim();
  // Already a bare video id
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.replace("/", "");
    }
    const v = url.searchParams.get("v");
    if (v) return v;
    const shortsMatch = url.pathname.match(/\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[1];
  } catch {
    // not a valid URL, fall through
  }
  throw new Error("Couldn't parse a video ID from that YouTube link.");
}

async function fetchYoutubeTitle(videoId: string): Promise<string> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${videoId}`
      )}&format=json`
    );
    if (!res.ok) return `YouTube video ${videoId}`;
    const data = (await res.json()) as { title?: string };
    return data.title || `YouTube video ${videoId}`;
  } catch {
    return `YouTube video ${videoId}`;
  }
}

export async function extractFromYoutube(
  link: string
): Promise<ExtractResult> {
  const videoId = parseYoutubeVideoId(link);

  const [transcriptParts, title] = await Promise.all([
    YoutubeTranscript.fetchTranscript(videoId).catch((err: unknown) => {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(
        `Couldn't fetch a transcript for that video (${message}). It may not have captions available.`
      );
    }),
    fetchYoutubeTitle(videoId),
  ]);

  const raw = transcriptParts
    .map((part) => part.text)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  if (!raw) {
    throw new Error("The transcript for that video was empty.");
  }

  const { text, warning } = truncate(raw);
  return { text, sourceTitle: title, sourceKind: "youtube", warning };
}
