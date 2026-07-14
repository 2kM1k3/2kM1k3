import { NextResponse } from "next/server";
import {
  extractFromFile,
  extractFromPastedText,
  extractFromYoutube,
} from "@/lib/extract";

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "No file provided." }, { status: 400 });
      }
      const result = await extractFromFile(file);
      return NextResponse.json(result);
    }

    const body = await request.json();

    if (body.mode === "youtube") {
      if (typeof body.url !== "string" || !body.url.trim()) {
        return NextResponse.json({ error: "No YouTube URL provided." }, { status: 400 });
      }
      const result = await extractFromYoutube(body.url);
      return NextResponse.json(result);
    }

    if (body.mode === "paste") {
      if (typeof body.text !== "string") {
        return NextResponse.json({ error: "No text provided." }, { status: 400 });
      }
      const result = extractFromPastedText(body.text, body.title);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Unknown extraction mode." }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Extraction failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
