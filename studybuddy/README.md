# StudyBuddy

Turn a file, a block of pasted notes, or a YouTube link into a study kit: an
AI-recommended study method, organized notes, flashcards, and oral exam
questions — tailored to the actual content.

## How it works

1. **Bring your material.** Upload a `.pdf` / `.docx` / `.txt` / `.md` file,
   paste notes directly, or drop in a YouTube URL. For YouTube, the video's
   transcript is fetched automatically (the video needs captions available).
2. **Add context (optional).** Subject and chapter/topic name — used to focus
   the output, not required.
3. **Generate.** The extracted text is sent to Claude, which:
   - Analyzes the structure of the material (dense vocabulary, step-by-step
     procedure, conceptual relationships, chronological narrative, etc.)
   - Picks the single best-fit study method and explains why
   - Writes structured markdown study notes
   - Generates 10–20 flashcards
   - Generates 6–10 oral exam questions with the key points a strong answer
     should hit

Study kits are saved to the browser's `localStorage` (last 20) so you can
revisit them — there's no server-side database or account system in this
version.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS
- `@anthropic-ai/sdk` — calls Claude (`claude-opus-4-8`) with structured
  outputs (`output_config.format: json_schema`) so the response is always
  valid, typed JSON
- `pdf-parse` / `mammoth` for PDF/DOCX text extraction
- `youtube-transcript` for pulling YouTube captions

## Setup

```bash
npm install
```

Set an Anthropic API key before generating study kits:

```bash
export ANTHROPIC_API_KEY=sk-ant-...
```

(Extraction — file upload, paste, YouTube transcript — works without a key.
Only the "Generate study kit" step calls Claude.)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project layout

```
src/
  app/
    page.tsx                # main flow: upload -> details -> results
    api/extract/route.ts    # file/paste/YouTube -> raw text
    api/generate/route.ts   # raw text -> study method + notes + flashcards + oral Qs
  components/
    UploadForm.tsx           # file / paste / YouTube tabs
    DetailsForm.tsx          # subject + chapter, triggers generation
    ResultsView.tsx          # method banner + notes/flashcards/oral tabs
    FlashcardDeck.tsx        # flip-card flashcard viewer
    MarkdownNotes.tsx        # tiny markdown renderer (headings/bullets/bold)
  lib/
    extract.ts               # PDF/DOCX/text/YouTube -> plain text
    generate.ts               # Claude call + JSON schema
    types.ts
```

## Known limitations

- No accounts/multi-device sync — study kits live in browser `localStorage`.
- Scanned/image-only PDFs aren't supported (no OCR).
- YouTube videos without captions can't be transcribed.
- Long sources are truncated to ~120k characters before being sent to Claude.

## Build

```bash
npm run lint
npm run build
```
