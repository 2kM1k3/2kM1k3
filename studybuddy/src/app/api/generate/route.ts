import { NextResponse } from "next/server";
import { generateStudyPack } from "@/lib/generate";
import type { StudyPack } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, subject, chapter, sourceTitle } = body;

    if (typeof text !== "string" || !text.trim()) {
      return NextResponse.json({ error: "No material to study." }, { status: 400 });
    }

    const generated = await generateStudyPack({
      text,
      subject: typeof subject === "string" ? subject : "",
      chapter: typeof chapter === "string" ? chapter : "",
      sourceTitle: typeof sourceTitle === "string" ? sourceTitle : "Uploaded material",
    });

    const pack: StudyPack = {
      subject: typeof subject === "string" ? subject : "",
      chapter: typeof chapter === "string" ? chapter : "",
      sourceTitle: typeof sourceTitle === "string" ? sourceTitle : "Uploaded material",
      ...generated,
    };

    return NextResponse.json(pack);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Generation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
