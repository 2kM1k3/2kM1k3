import Anthropic from "@anthropic-ai/sdk";
import type { StudyPack } from "./types";

const client = new Anthropic();

// Which Claude model to use. Override with the STUDYBUDDY_MODEL env var —
// e.g. "claude-haiku-4-5" for the cheapest/fastest kits, "claude-sonnet-5"
// for a middle ground, or leave the default for the highest quality.
const MODEL = process.env.STUDYBUDDY_MODEL || "claude-opus-4-8";

const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "recommendedMethod", "keyTopics", "notes", "flashcards", "oralQuestions"],
  properties: {
    summary: {
      type: "string",
      description: "2-4 sentence overview of what this material covers.",
    },
    recommendedMethod: {
      type: "object",
      additionalProperties: false,
      required: ["name", "reasoning", "howTo"],
      properties: {
        name: {
          type: "string",
          description:
            "Name of the single best-fit study method for this specific content, e.g. 'Active Recall + Spaced Repetition', 'Concept Mapping', 'Worked Examples & Practice Problems', 'Feynman Technique', 'Timeline/Sequence Mapping', 'Case-Based Reasoning'.",
        },
        reasoning: {
          type: "string",
          description:
            "2-3 sentences on why this method fits this specific content better than the alternatives, referencing the actual structure of the material (e.g. dense terminology, procedural steps, chronological events, conceptual relationships).",
        },
        howTo: {
          type: "array",
          items: { type: "string" },
          description: "3-6 concrete, short action steps for applying this method to this material.",
        },
      },
    },
    keyTopics: {
      type: "array",
      items: { type: "string" },
      description: "5-10 short topic/subtopic labels covered in the material, in a sensible order.",
    },
    notes: {
      type: "string",
      description:
        "Well-organized study notes in markdown: headings per topic, bullet points, bolded key terms, and short explanations. Should stand alone as a study document.",
    },
    flashcards: {
      type: "array",
      description: "10-20 flashcards covering the most important, testable facts and concepts.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["front", "back"],
        properties: {
          front: { type: "string", description: "A question or term prompt." },
          back: { type: "string", description: "A concise, correct answer." },
        },
      },
    },
    oralQuestions: {
      type: "array",
      description: "6-10 open-ended questions an examiner might ask verbally about this material, ordered from foundational to more probing.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "idealAnswerPoints"],
        properties: {
          question: { type: "string" },
          idealAnswerPoints: {
            type: "array",
            items: { type: "string" },
            description: "2-4 bullet points a strong verbal answer should hit.",
          },
          followUp: {
            type: "string",
            description: "An optional natural follow-up question an examiner might ask next.",
          },
        },
      },
    },
  },
} as const;

function buildPrompt(params: {
  text: string;
  subject: string;
  chapter: string;
  sourceTitle: string;
}): string {
  return `You are an expert study coach helping a student master the material below.

Subject: ${params.subject || "(not specified)"}
Chapter/Topic: ${params.chapter || "(not specified)"}
Source: ${params.sourceTitle}

Analyze the material's structure (is it dense facts/vocabulary, step-by-step procedures, conceptual relationships, a chronological narrative, or worked problems?) and pick the ONE study method that best fits it. Then produce study notes, flashcards, and oral exam questions tailored to that material.

--- MATERIAL START ---
${params.text}
--- MATERIAL END ---`;
}

export async function generateStudyPack(params: {
  text: string;
  subject: string;
  chapter: string;
  sourceTitle: string;
}): Promise<Omit<StudyPack, "subject" | "chapter" | "sourceTitle">> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 8000,
    thinking: { type: "adaptive" },
    output_config: {
      effort: "medium",
      format: {
        type: "json_schema",
        schema: RESPONSE_SCHEMA,
      },
    },
    messages: [{ role: "user", content: buildPrompt(params) }],
  });

  if (response.stop_reason === "refusal") {
    throw new Error(
      "The model declined to process this material. Try different content."
    );
  }

  const textBlock = response.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No structured output returned by the model.");
  }

  const parsed = JSON.parse(textBlock.text) as Omit<
    StudyPack,
    "subject" | "chapter" | "sourceTitle"
  >;
  return parsed;
}
