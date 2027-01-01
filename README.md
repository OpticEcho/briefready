# BriefReady

Turn messy, unstructured client requests into editable, copyable, and verified project briefs in seconds.

**Live Demo:** <https://briefready-blush-gamma.vercel.app/>

---

## Overview

**BriefReady** helps freelancers, agencies, and product teams eliminate back-and-forth ambiguity before starting work. Paste a raw client email, chat log, or message, and BriefReady analyzes it using Gemini to produce a structured brief complete with verbatim quote verification, vague-term detection, a readiness checklist, and client-friendly follow-up questions.

## Key Features

* **Structured Brief Generation:** Automatically extracts scope, deliverables, goals, timelines, and constraints from raw client text.
* **Verbatim Quote Verification:** Links extracted requirements directly to exact quotes from the original request to prevent AI hallucinations.
* **Vague-Term Flagging:** Highlights ambiguous words or phrases (e.g., *"modern"*, *"ASAP"*, *"simple"*) that need clarification before work begins.
* **Brief Readiness Checklist:** Evaluates how complete and actionable the brief is across key project dimensions.
* **Client-Friendly MCQ Options:** Generates ready-to-send multiple-choice questions to resolve missing details or vague terms quickly.
* **Editable & Copyable Output:** Fine-tune the generated brief inline and copy it straight into your workflow, Notion, or client emails.

## Tech Stack

* **Framework:** [Next.js](https://nextjs.org/) (App Router)
* **UI & Styling:** [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/)
* **Validation:** [Zod](https://zod.dev/)
* **AI Model:** Google Gemini API (`gemini-3.8-flash`)
* **Deployment:** [Vercel](https://vercel.com/)

## Getting Started

### Prerequisites

* Node.js 18+ installed
* A Google AI Studio API key ([Get one here](https://aistudio.google.com/))

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/OpticEcho/briefready.git
   cd briefready
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:** Create a `.env.local` file in the root directory and add the following:

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.8-flash
   ```

4. **Run the development server:**

   ```bash
   npm run dev
   ```

5. Open <http://localhost:3000> in your browser to use the app.

## Environment Variables

| Variable | Description | Example |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Your Google AI Studio API key for Gemini access | `AIza...` |
| `GEMINI_MODEL` | The Gemini model identifier used for brief generation | `gemini-3.8-flash` |

## Deployment

This project is deployed on **Vercel**. To deploy your own instance:

1. Push your repository to GitHub.
2. Import the project into [Vercel](https://vercel.com/new).
3. Add `GEMINI_API_KEY` and `GEMINI_MODEL` under **Project Settings → Environment Variables**.
4. Deploy!

## License

This project is licensed under the MIT License.