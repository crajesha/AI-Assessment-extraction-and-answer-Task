# VedaAI — AI Assessment Extraction & Answer Mapping

A teacher uploads a question paper and one student's handwritten answer sheet. The app extracts every question, reads the handwritten answers, maps each answer back to its question (even if answered out of order), highlights the exact answer region on the original page, and optionally grades the answer with AI feedback.

Built to closely follow the VedaAI Figma prototype supplied for this assignment.

## Project Overview

Flow: **Upload → Start Mapping → Processing → Question Extraction → Answer Extraction → Answer Mapping → Answer Region Highlighting → Optional Grading/Feedback → Teacher Review**.

The app is fully driven by whatever documents are uploaded — nothing about the questions, answers, mappings, or scores is hard-coded. The only exception is an explicitly-labelled **Demo Mode** (see below) used when no Gemini API key is configured.

## Features

- Upload question paper + answer sheet as PDF, PNG, or JPG (10MB default limit, configurable)
- Lightweight sign-in screen gating the app (client-side session, no backend — matches the "no auth/database required" constraint while still giving a working login + profile experience)
- Working sidebar/mobile navigation across Home, My Classroom, Assignments, Exams, and My Library, plus a profile menu (Profile / Log out) on the avatar
- Real-time staged progress screen (SSE) while documents are processed
- Every question extracted in original printed order, with labelled sub-parts (`11(a)`, `11(b)`, `12`) kept as separate records — never merged
- Handwritten answer transcription with per-region bounding boxes, normalized to the original page's coordinate system so they stay correctly positioned across zoom levels and screen sizes
- Robust answer↔question mapping that works even when a student answers out of printed order, with confidence scoring and a deterministic heuristic fallback for explicit "Q2"-style labels
- Unanswered questions clearly flagged; content that can't be confidently matched shows up as "Unmatched Content" instead of being silently dropped
- Multi-page answers: all regions belonging to one answer are linked, with a small "Page 2 / Page 3" stepper in the viewer
- Optional AI grading with per-question feedback and a marks badge (green = full marks, orange = partial, red = zero/unanswered)
- Document viewer with zoom, page navigation, and a highlight overlay that tracks the selected question
- Responsive layout: 3-column desktop (sidebar / questions / answer sheet), tabbed mobile layout (Questions ↔ Answer Sheet), matching the Figma reference
- Clean error states for invalid files, oversized files, no-questions-detected, and AI/API failures

## Architecture

```
src/
  app/
    page.tsx                 # phase switch: upload -> processing -> results
    api/process/route.ts     # SSE endpoint that drives the whole pipeline
  components/                # presentational, one concern per file
  lib/
    ai/
      provider.ts             # AIProvider interface (framework-agnostic)
      gemini-provider.ts       # Gemini implementation (structured JSON output)
      demo-provider.ts         # Offline fallback, clearly labelled "demo"
      index.ts                 # getAIProvider() factory - the only place a
                                # provider is chosen
    services/
      pipeline.ts               # orchestrates the full multi-stage pipeline
      questionOrder.ts          # printed-order parsing/sorting, stable IDs
      mapping.ts                 # heuristic matcher + conflict reconciliation
    pdf/rasterize.ts            # PDF/image -> per-page PNG (pdfjs-dist + canvas)
    coords.ts                    # normalized <-> pixel coordinate conversion
    store.ts                      # zustand client state
    types.ts                       # shared domain types
  tests/                            # vitest unit tests
```

No AI calls are made directly from UI components — everything goes through the `AIProvider` interface, so a different backend (e.g. a Claude-based `OptionalClaudeProvider`) can be swapped in from `lib/ai/index.ts` without touching the pipeline or the UI.

## AI Pipeline

```
Question paper file --> rasterize to page images --> extractQuestions()
Answer sheet file   --> rasterize to page images --> extractAnswers()
                                                            |
                                        (questions, answers)v
                                                     mapAnswers()  --+
                                             heuristicMap() (fallback) +--> reconcileMappings()
                                                            |
                                                    gradeAnswers() (optional)
                                                            |
                                                       ExtractionResult
```

Each stage is a separate, independently-typed call — the AI is never asked to do everything in one giant prompt. Every stage streams a progress event back to the client over SSE (`uploading -> reading question paper -> extracting questions -> reading answer sheet -> detecting answer regions -> mapping answers -> grading -> finalizing`).

## Technology Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (design tokens in `globals.css` matched to the Figma palette)
- Zustand for client state
- `pdfjs-dist` + `canvas` for server-side PDF -> PNG rasterization
- `@google/generative-ai` for Gemini structured-output calls
- Vitest for unit tests
- lucide-react for icons

## Gemini Integration

Set `GEMINI_API_KEY` (get one free at Google AI Studio) and the app automatically uses `GeminiProvider`, built on Google's current `@google/genai` SDK. Every stage requests `responseMimeType: "application/json"` with an explicit `responseSchema`, so the pipeline never depends on parsing free-form text. If extraction fails (bad key, model error, blocked response, malformed JSON), the actual reason is surfaced to the teacher in the UI's error banner rather than failing silently.

## Optional Claude Review/Integration

Claude was used during development as an **architecture/code reviewer** — checking question-numbering edge cases, mapping-conflict logic, the coordinate math, and responsive behavior — rather than as a second extraction provider. The `AIProvider` interface leaves room for an `OptionalClaudeProvider` if a Claude-backed multimodal pipeline is wanted later; it isn't implemented in this submission because Gemini's multimodal document understanding was the assignment's preferred path.

## Question Extraction

`GeminiProvider.extractQuestions` prompts the model to preserve exact printed numbering, treat `(a)/(b)/(c)` sub-parts as separate records, and never invent questions. `lib/services/questionOrder.ts` then acts as a safety net: it parses any question number (`"11(a)"`, `"13 (c)"`, `"Q4"`) into a sortable key and re-sorts the list by printed order even if the model's own `order` field is missing or noisy, and assigns stable, collision-free IDs.

## Answer Extraction

`GeminiProvider.extractAnswers` is given the already-extracted question list for context and asked to: transcribe each distinct answer, capture any explicit question label the student wrote, report **normalized (0-1) bounding boxes per page**, group multi-page continuations of the same answer into one record, and route anything that can't be confidently tied to a question into `unmatchedAnswers` instead of discarding it.

## Answer Mapping

Two mapping passes run and are reconciled:

1. **AI mapping** (`mapAnswers`) — explicit-label matching first, semantic similarity as a fallback, each with a confidence score.
2. **Heuristic mapping** (`heuristicMap`) — a deterministic, dependency-free matcher based purely on parsed question numbers, used both as a safety net and to make the matching logic unit-testable without network access.

`reconcileMappings` then guarantees every question appears exactly once and no single answer is claimed by two different questions (highest-confidence claim wins; the loser is marked unanswered rather than silently duplicated).

Confidence thresholds (configurable in `lib/types.ts`):

- `>= 0.85` -> high confidence
- `0.60-0.84` -> needs review (shown with an amber "Needs review" badge)
- `< 0.60` -> low confidence

## Bounding Box Highlighting

Regions are stored normalized (`0.0-1.0`) relative to each page's own rasterized dimensions — never as fixed screen pixels. In the viewer, the page image and its overlay wrapper are sized together, so a highlight expressed as a CSS percentage of that wrapper is mathematically identical to converting normalized coordinates into the current pixel size at any zoom level. This is what keeps a highlight aligned when zooming, resizing the window, or switching pages — see `lib/coords.ts` (also directly unit-tested) and `components/HighlightOverlay.tsx`.

## Grading

Optional per the assignment. When enabled (whenever an answer is mapped), `gradeAnswers` scores 0-maxMarks, writes answer-specific feedback (never generic boilerplate), and reports its own `gradingConfidence` — the UI does not pretend certainty it doesn't have; low-confidence mappings surface a "Needs review" / "Low confidence" badge next to the feedback.

## Local Setup

```bash
cd vedaai
npm install
cp .env.example .env.local   # add your GEMINI_API_KEY (optional - see Demo Mode)
npm run dev
```

Open http://localhost:3000. On first load you'll see a lightweight sign-in screen (no backend — enter any email + a 4+ character password) before the Sidebar/Exams flow.

Run tests: `npm test`
Production build: `npm run build && npm start`

## Environment Variables

See `.env.example`:

- `GEMINI_API_KEY` — required for real extraction; app runs in Demo Mode without it
- `GEMINI_MODEL` — optional override, defaults to `gemini-2.0-flash`
- `MAX_FILE_SIZE_MB` — optional upload size cap, defaults to `10`
- `ANTHROPIC_API_KEY` — only needed if a Claude provider is wired in later

## Deployment

Designed for Vercel:

```bash
vercel
```

Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`, `MAX_FILE_SIZE_MB`) as environment variables in the Vercel project settings. No database or auth is required — everything is processed in-memory per request.

**Known limitation:** PDF rasterization uses the native `canvas` package. It installs cleanly via prebuilt binaries on Vercel's standard Node runtime, but if your deployment target doesn't support native modules, either upload page images directly instead of PDFs, or swap `lib/pdf/rasterize.ts` for a WASM-based rasterizer.

## Known Limitations

- **Demo Mode** (no `GEMINI_API_KEY`) uses a small fixed sample dataset (clearly labelled with a banner in the UI) so the app remains exercisable offline — it does not read your uploaded files in this mode. Add a key to process real documents.
- **Login** is a client-side session only (per the assignment's "no auth/database required" constraint) — there's no real account system or password verification against a server.
- Pages are rasterized at up to 1600px on the longest side, which balances viewer quality against AI request size/latency; this is not the original scanner resolution.
- PDF rasterization depends on the native `canvas` package (with `DOMMatrix`/`ImageData` polyfills wired up for `pdfjs-dist`'s Node rendering path); if `canvas` fails to load in a given hosting environment, the app returns a clear message asking for PNG/JPG uploads instead of PDF (image uploads never depend on `canvas`).
- OCR/handwriting quality depends entirely on Gemini's multimodal accuracy on the specific handwriting — messy handwriting will lower `confidence` scores rather than silently failing, but very poor scans can still produce wrong transcriptions.
- Grading is inherently approximate; `gradingConfidence` should be read as a signal for teacher review, not a guarantee.
- No persistence — results live only for the current session/request (per the assignment's "no database" constraint).
- "My Classroom", "Assignments", and "My Library" are placeholder sections (styled, navigable, but not implemented) — the assignment's core flow lives entirely under "Exams".

## AI-Assisted Development

This project was built end-to-end with Claude Code assistance: scaffolding the Next.js/Tailwind app, designing the `AIProvider` abstraction and multi-stage pipeline, implementing the Gemini structured-output prompts, the coordinate-normalization/highlighting approach, the Figma-matched UI components, and the Vitest test suite for question-number parsing, answer mapping (including out-of-order and conflicting-claim cases), and coordinate conversion across zoom levels. All AI-generated code was reviewed, built, and smoke-tested (including a full pipeline run against generated test PDFs) before inclusion.
