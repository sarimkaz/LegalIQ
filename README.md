# LegalIQ — AI-Driven Legal Intelligence Platform

**LegalIQ** is a full-stack legal intelligence and case analytics platform engineered specifically for Indian jurisprudence (Supreme Court and High Court judgments). It transforms dense, unstructured court judgment PDFs into structured, interactive **Case Intelligence Cards**—complete with paragraph-level source verification, interactive citation network graphs, predictive outcome analytics, automated argument drafting, and a context-aware legal AI assistant.
<img width="1600" height="787" alt="image" src="https://github.com/user-attachments/assets/a4c17202-5028-4570-bffd-4485f93d95bd" />
<img width="1600" height="791" alt="image" src="https://github.com/user-attachments/assets/ddfe958d-837d-4d6c-a3ad-0ebc8221e494" />
<img width="1600" height="786" alt="image" src="https://github.com/user-attachments/assets/062b161a-08a5-4761-aa05-b17b76dc0c3a" />
<img width="1600" height="787" alt="image" src="https://github.com/user-attachments/assets/dc39a499-9bea-4d5c-90a7-5137aecd08f7" />
<img width="1600" height="791" alt="image" src="https://github.com/user-attachments/assets/e5ad9cd9-8f3b-4b5e-8379-1ad6dea7ec8b" />
<img width="1600" height="794" alt="image" src="https://github.com/user-attachments/assets/5e4f981e-7f2f-4503-85e0-7f5d15e928d5" />
<img width="1600" height="795" alt="image" src="https://github.com/user-attachments/assets/903bd154-14d3-4166-92a3-3dd602e3f1fc" />
<img width="1600" height="796" alt="image" src="https://github.com/user-attachments/assets/c5b85dd8-7ebb-41d6-b333-36a3db8971c8" />
<img width="1600" height="791" alt="image" src="https://github.com/user-attachments/assets/11b30af5-86e7-40bf-ac6d-07c28c8e3f22" />
<img width="1600" height="792" alt="image" src="https://github.com/user-attachments/assets/12ebabc7-9a55-417a-9846-9c5aaf995d49" />
<img width="1600" height="794" alt="image" src="https://github.com/user-attachments/assets/7fcae802-218a-4878-94f5-eb5bbdeabf7d" />
<img width="1600" height="791" alt="image" src="https://github.com/user-attachments/assets/cbf98a9c-37b9-4406-ade2-702a7ac61e48" />
<img width="1600" height="789" alt="image" src="https://github.com/user-attachments/assets/0a0fab9b-d31e-4543-9df9-0415083bce96" />
<img width="1600" height="787" alt="image" src="https://github.com/user-attachments/assets/3d739141-b58b-47b0-81f6-4ac373bf125e" />
<img width="1600" height="802" alt="image" src="https://github.com/user-attachments/assets/1ded3f27-b448-4fdb-87f8-4307d7c3a699" />

## Table of Contents

1. [Purpose & Problem Statement](#purpose--problem-statement)
2. [Key Features](#key-features)
3. [System Architecture & Data Flow](#system-architecture--data-flow)
4. [Multi-Agent AI Pipeline](#multi-agent-ai-pipeline)
5. [Tech Stack](#tech-stack)
6. [Data Structures & JSON Schemas](#data-structures--json-schemas)
7. [API Reference](#api-reference)
8. [UI/UX Design System ("Obsidian & Steel")](#uiux-design-system-obsidian--steel)
9. [Project Directory Structure](#project-directory-structure)
10. [Local Setup & Installation](#local-setup--installation)
11. [Scalability & Future Roadmap](#scalability--future-roadmap)

## Purpose & Problem Statement

Indian court judgments are notoriously lengthy, dense, and unstructured—often spanning dozens or hundreds of pages of interwoven facts, statutory references (IPC, CrPC, Constitution), opposing counsel arguments, and historical precedents. Legal researchers, advocates, and law students spend hours manually reading and cross-referencing documents just to extract core holdings or verify whether a cited precedent was followed, distinguished, or overruled.

**LegalIQ** solves this by automating the entire document-to-intelligence lifecycle:

* **Zero-Friction Ingestion:** Drag-and-drop any judgment PDF and watch an 8-stage AI pipeline dissect the document.
* **Verifiable Intelligence:** Every extracted legal issue, argument, statute, and precedent is linked back to its exact paragraph (`¶`) in the original judgment text via a resizable side-by-side reader.
* **Actionable Legal Strategy:** Beyond summarization, LegalIQ helps counsel draft counterarguments, visualize precedent networks, detect logical contradictions, and query the case in natural language.

## Key Features

### 1. Judgment Ingestion & 8-Step AI Pipeline (`UploadPage`)
* HTML5 Drag-and-Drop PDF uploader with client-side MIME validation (`application/pdf`).
* Real-time 8-step visual pipeline stepper providing transparent feedback during asynchronous backend processing.

### 2. Resizable Side-by-Side Workspace (`SideBySideViewer`)
* Powered by `react-resizable-panels`, pairing the **Original Judgment File** on the left with the **Intelligence Workspace** on the right.
* **Interactive Citation Jumping:** Clicking any paragraph reference badge (`¶12`) in the Intelligence Card smoothly scrolls the original judgment to that exact paragraph and applies a temporary glowing highlight.

### 3. 11-Tab Case Intelligence Card (`CaseCard`)
* **Overview (`IssueSection`, `SummarySection`, `ContradictionPanel`, `ExplainabilityPanel`):** Displays court hierarchy badges, verdict status, core legal issue, judicial headnote, plain-English summary, detected logic conflicts, and an expandable AI Explainability Trace.
* **Arguments (`ArgumentsSection`):** Structured breakdown of Petitioner Arguments, Respondent Arguments, and Court Findings with source paragraph links.
* **Laws (`LawsSection`):** Categorized statutory mapping grouped by **IPC**, **CrPC**, **Constitution**, and **Other** acts, with section descriptions and click-to-jump references.
* **Precedents (`PrecedentsSection`):** Lists all cited cases with judicial treatment badges (`supporting`, `distinguished`, `overruled`) and a modal popup displaying each precedent's mini-summary.
* **Citation Graph (`CitationGraph`):** Interactive 2D force-directed network (`react-force-graph-2d`) visualizing how the anchor case connects to cited precedents. Includes directional particles for supporting cases, treatment filters, hover tooltips, and a split-pane node inspector.
* **Predict (`PredictivePanel`):** AI-estimated probability meters for Conviction Likelihood, Acquittal Likelihood, Bail Possibility, and Appeal Success, alongside key influencing factors and a legal disclaimer.
* **Timeline (`TimelinePanel`):** Chronological vertical timeline of case events extracted from the judgment.
* **Draft (`DraftAssistant`):** Generates tailored legal strategy for either the `Petitioner` or `Respondent`, outputting supporting precedents, anticipated counterarguments, and a strategy note.
* **Similar (`SimilarCases`):** Surfaces top semantically similar judgments from the repository with percentage match scores.
* **Translate (`MultilingualPanel`):** On-demand translation of the Headnote, Plain Summary, and Verdict into major Indian languages (**Hindi, Marathi, Tamil, Telugu, Kannada, Gujarati**).
* **LAWbot (`LegalBot`):** Context-aware conversational AI assistant scoped strictly to the active judgment, complete with one-click quick prompts.

### 4. Confidence & Transparency Layer (`ConfidenceLayer`)
* Persistent telemetry bar displaying extraction confidence percentages across core dimensions (Laws, Arguments, Precedents, Contradictions) plus system warnings.

### 5. Smart Repository Search (`SearchPage`)
* Multi-parameter filtering by **IPC Section**, **CrPC Section**, **Court Level**, **Keyword**, and toggleable **Verdict Type** (`acquittal`, `conviction`, `appeal_allowed`, `appeal_dismissed`).
* Automatically strips empty filter fields before dispatching lightweight API queries.

### 6. Legal Alert Watchlist (`WatchlistPage`)
* Allows users to track specific IPC/CrPC sections, Constitutional Articles, or keywords.
* Uses **Optimistic UI Updates** for instant visual feedback while persisting alerts to the backend.

### 7. Judicial Analytics (`JudgePage`)
* Dedicated judge profile view featuring Conviction Rate, Acquittal Rate, a Recharts breakdown pie chart (Convictions, Acquittals, Bail Granted), and recent ruling patterns.

## System Architecture & Data Flow

```text
+-------------------------------------------------------------------------+
|                        FRONTEND (React + Tailwind)                      |
|  +--------------+   +--------------+   +--------------+   +----------+  |
|  |  UploadPage  |   | AnalysisPage |   |  SearchPage  |   |Watchlist |  |
|  | (FormData)   |   |(11-Tab Card) |   |(Clean Query) |   |(Optimist)|  |
|  +------+-------+   +------^-------+   +------+-------+   +----+-----+  |
|         |                  |                  |                |        |
|         +------------------+--------+---------+----------------+        |
|                                     | Axios HTTP Client (services/api)  |
+-------------------------------------+-----------------------------------+
                                      v
+-------------------------------------------------------------------------+
|                       BACKEND (FastAPI + Python)                        |
|                  CORSMiddleware  -->  APIRouter (/api)                  |
|  +----------------+  +--------------------------+  +-----------------+  |
|  | PDF Ingestion  |->|  Multi-Agent AI Engine   |->|  Data Storage / |  |
|  | (UploadFile)   |  | (Extraction & Synthesis) |  |  Case Repository|  |
|  +----------------+  +--------------------------+  +-----------------+  |
+-------------------------------------------------------------------------+
```

### End-to-End Request Lifecycle (Upload Flow)

1. **Capture:** User drops a PDF into `UploadPage.jsx`. The browser validates `file.type === 'application/pdf'`.
2. **Packaging:** The file is appended to a `FormData` object (`multipart/form-data`) so raw binary streams can be transmitted safely.
3. **Concurrent Execution:** React simultaneously dispatches the `POST /api/upload` Axios call and starts the 8-step UI stepper to maintain user engagement during backend latency.
4. **Streaming & Processing:** FastAPI receives the binary stream via `UploadFile` (preventing RAM spikes on large judgments) and runs the asynchronous AI extraction pipeline.
5. **Navigation & Hydration:** FastAPI returns a unique `case_id`. React Router navigates to `/analysis/:case_id`, where `AnalysisPage.jsx` fetches the full structured JSON dossier and hydrates the `SideBySideViewer`.

## Multi-Agent AI Pipeline

LegalIQ's intelligence engine is conceptualized as a modular **8-stage extraction pipeline** paired with **4 on-demand specialist agents**:

### Core Ingestion Pipeline (Executed on Upload)

1. **PDF Ingestion & Text Extraction Agent:** Parses raw PDF binary streams into indexed, newline-delimited paragraphs (`para-0`, `para-1`, ...) to enable exact citation anchoring.
2. **Issue Extractor Agent:** Identifies the central legal question(s), court hierarchy, verdict type, and exact source paragraph references.
3. **Argument Parser Agent:** Separates the text into structured lists of `petitioner_args`, `respondent_args`, and `court_findings`, tagging each with `paragraph_refs`.
4. **Statutory Mapper Agent:** Detects and classifies all invoked laws into `IPC`, `CrPC`, `Constitution`, and `Other`, extracting section numbers, contextual descriptions, and paragraph references.
5. **Precedent & Treatment Agent:** Extracts cited case names, formal citations, courts, mini-summaries, and determines judicial treatment (`supporting`, `distinguished`, `overruled`, `cited`) to construct the Citation Graph edges.
6. **Contradiction & Confidence Evaluator:** Scans for logical conflicts or evidentiary discrepancies (`high`, `medium`, `low` severity) and computes per-module AI confidence scores and system warnings.
7. **Summary & Headnote Agent:** Synthesizes both a formal editorial **Judicial Headnote** and an accessible **Plain-English Summary**, alongside a chronological **Case Timeline**.
8. **Case Card Assembler:** Consolidates all structured outputs and explainability traces into a unified Case Intelligence Card record.

### On-Demand Specialist Agents (Executed per Tab)

* **LAWbot (Conversational RAG Agent):** Answers case-specific natural language queries via `/api/chat/{caseId}`.
* **Draft Assistant Agent:** Generates side-specific (`petitioner` / `respondent`) supporting precedents, counterarguments, and litigation strategy via `/api/draft/{caseId}`.
* **Predictive Analytics Agent:** Estimates outcome probabilities and key factors based on statutory and historical patterns via `/api/predict/{caseId}`.
* **Multilingual Translation Agent:** Translates headnotes, plain summaries, and verdicts into regional Indian languages via `/api/translate/{caseId}`.

## Tech Stack

### Frontend
* **Framework:** React 18 (Create React App)
* **Routing:** `react-router-dom`
* **Styling:** Tailwind CSS v4 (`@tailwindcss/cli`) with custom Glassmorphism utilities
* **Icons:** `lucide-react`
* **Data Visualization:**
  * `react-force-graph-2d` (Interactive HTML5 Canvas Citation Network)
  * `recharts` (Judicial Analytics Pie Charts)
* **Layout & UX:**
  * `react-resizable-panels` (Split-pane document & workspace viewer)
  * `react-hot-toast` (Non-intrusive toast notifications)
* **Networking:** `axios`

### Backend
* **Framework:** FastAPI (Python)
* **ASGI Server:** Uvicorn (`--reload`)
* **Middleware:** FastAPI `CORSMiddleware`
* **Async I/O:** Native Python `async`/`await` & `UploadFile` streaming

## Data Structures & JSON Schemas

### 1. Case Intelligence Dossier (`GET /api/case/{id}`)

```json
{
  "case": {
    "id": "case_1042",
    "filename": "Jacob_Mathew_vs_State_of_Punjab.pdf",
    "court": "Supreme Court of India",
    "raw_text": "Paragraph 0 text...\nParagraph 1 text..."
  },
  "card": {
    "issue": "Determining the threshold for criminal negligence in the medical profession.",
    "issue_paragraph_refs": [12, 48],
    "verdict_type": "quashed",
    "verdict_summary": "The appeals are allowed. Prosecution under Section 304A/34 IPC is quashed.",
    "verdict": "Detailed operative order...",
    "headnote": "Formal editorial summary of the ruling...",
    "plain_summary": "Accessible plain-English explanation...",
    "petitioner_args": [
      { "argument": "Simple lack of care does not constitute criminal negligence.", "paragraph_refs": [14, 15] }
    ],
    "respondent_args": [
      { "argument": "Failure to provide an oxygen cylinder caused avoidable death.", "paragraph_refs": [6] }
    ],
    "court_findings": [
      { "argument": "Criminal liability requires gross negligence (mens rea).", "paragraph_refs": [48] }
    ],
    "timeline": [
      { "date": "1995-02-15", "event": "Patient admitted to CMC Hospital, Ludhiana." },
      { "date": "2005-08-05", "event": "Supreme Court quashes criminal prosecution." }
    ],
    "contradictions": [
      { "type": "Evidentiary Conflict", "severity": "medium", "contradiction_note": "Conflicting witness statements regarding cylinder availability." }
    ],
    "confidence_scores": {
      "laws": 95,
      "arguments": 92,
      "precedents": 98,
      "contradictions": 85
    },
    "warnings": [],
    "explainability": "Extraction trace detailing paragraph anchors and statutory regex matches."
  },
  "laws": [
    {
      "law_type": "IPC",
      "section": "304A",
      "description": "Causing death by negligence.",
      "paragraph_ref": ["¶", "12"]
    }
  ],
  "precedents": [
    {
      "cited_case_name": "Dr. Suresh Gupta v. Govt. of NCT of Delhi",
      "citation": "(2004) 6 SCC 422",
      "court": "Supreme Court of India",
      "usage_type": "supporting",
      "paragraph_ref": "['24', '49']",
      "mini_summary": "Established that only gross negligence attracts criminal liability under S. 304A IPC."
    }
  ]
}
```

### 2. Citation Graph Payload (`GET /api/citations/{caseId}`)

```json
{
  "nodes": [
    { "id": "main", "label": "Jacob Mathew v. State of Punjab", "type": "main", "citation": "AIR 2005 SC 3180" },
    { "id": "p1", "label": "Dr. Suresh Gupta v. NCT Delhi", "type": "cited", "citation": "(2004) 6 SCC 422", "mini_summary": "..." }
  ],
  "edges": [
    { "source": "main", "target": "p1", "usage_type": "supporting", "reason": "Reaffirmed the gross negligence standard." }
  ]
}
```

### 3. Predictive Analytics Payload (`GET /api/predict/{caseId}`)

```json
{
  "prediction": {
    "conviction_likelihood": 18,
    "acquittal_likelihood": 82,
    "bail_possibility": 90,
    "appeal_success_likelihood": 76,
    "key_factors": ["Absence of gross negligence", "Supporting Supreme Court precedent"],
    "disclaimer": "Statistical estimate for research purposes only; not legal advice."
  }
}
```

## API Reference

All backend endpoints are mounted under the `/api` prefix (`http://localhost:8000/api`).

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/upload` | Accepts `multipart/form-data` PDF (`file`), runs the AI pipeline, returns `{ case_id }`. |
| `GET` | `/api/case/{id}` | Retrieves the full Case Intelligence Dossier (`case`, `card`, `laws`, `precedents`). |
| `GET` | `/api/search` | Queries cases using optional params: `ipc_section`, `crpc_section`, `court_level`, `verdict_type`, `keyword`. |
| `GET` | `/api/watchlist/{user_id}` | Fetches all active legal alerts for a user. |
| `POST` | `/api/watchlist` | Creates a new alert (`{ user_id, alert_type, alert_value }`). |
| `GET` | `/api/citations/{case_id}` | Returns `nodes` and `edges` for the interactive Citation Network Graph. |
| `GET` | `/api/predict/{case_id}` | Runs predictive outcome modeling for the specified case. |
| `GET` | `/api/draft/{case_id}` | Generates legal arguments & counterarguments for `side` (`petitioner` / `respondent`). |
| `GET` | `/api/similar/{case_id}` | Returns top semantically similar cases with similarity scores. |
| `GET` | `/api/translate/{case_id}` | Translates case summaries into the target Indian language. |
| `POST` | `/api/chat/{case_id}` | Sends `{ question }` to LAWbot and returns `{ answer }`. |
| `GET` | `/api/judge/{name}` | Retrieves conviction/acquittal statistics and recent ruling patterns for a judge. |

## UI/UX Design System ("Obsidian & Steel")

LegalIQ uses a calm, high-contrast, serious design language inspired by modern enterprise legal-AI tools:

* **Canvas:** Deep Slate-Obsidian (`#020617`) with subtle fixed radial ambient glows so frosted glass cards have depth to blur against.
* **Glassmorphism (`.glass-card`):** Translucent slate (`rgba(15, 23, 42, 0.55)`), `backdrop-filter: blur(18px)`, hairline borders (`rgba(255, 255, 255, 0.08)`), and soft ambient shadows.
* **Typography:**
  * **UI & Body:** `Inter` — optimized for dense, long-form reading.
  * **Editorial Headings & Headnotes:** `Newsreader` (`.font-serif-legal`) — conveys legal gravitas.
  * **Citations, Sections & Metrics:** `JetBrains Mono` (`.font-mono-legal`) — makes IPC/CrPC sections and paragraph refs (`¶12`) scannable.
* **Color Hierarchy:**
  * **Primary Action Buttons:** Crisp Ivory (`bg-slate-100 text-slate-950`) — zero neon distraction.
  * **Accent:** Muted Steel Blue (`sky-400`) for active tabs, icons, and citation anchors.
  * **Semantic Status:** Desaturated Emerald (`emerald-300`) for acquittals/supporting precedents; Desaturated Rose (`rose-300`) for convictions/overruled precedents/conflicts.
* **Custom Scrollbars:** Ultra-thin (`6px`), transparent-track slate scrollbars across all panes.

## Project Directory Structure

```text
LegalIQ/
├── backend/
│   ├── main.py                      # FastAPI entry point, CORSMiddleware, APIRouter
│   └── ...                          # AI pipeline modules, database/storage, routers
│
└── legal-intelligence-frontend/
    ├── public/
    │   ├── index.html
    │   └── Legal-Service-Plan.jpeg  # Translucent hero background for UploadPage
    ├── src/
    │   ├── components/
    │   │   ├── ArgumentsSection.jsx # Petitioner, Respondent & Court Findings
    │   │   ├── CaseCard.jsx         # 11-tab intelligence workspace controller
    │   │   ├── CitationGraph.jsx    # Interactive react-force-graph-2d network
    │   │   ├── ConfidenceLayer.jsx  # AI confidence telemetry & warnings bar
    │   │   ├── ContradictionPanel.jsx # Logic conflict cards with severity badges
    │   │   ├── DraftAssistant.jsx   # Petitioner/Respondent argument generator
    │   │   ├── ExplainabilityPanel.jsx # Expandable AI extraction trace
    │   │   ├── IssueSection.jsx     # Court/verdict badges, core issue & refs
    │   │   ├── LawsSection.jsx      # Grouped IPC/CrPC/Constitution cards
    │   │   ├── LegalBot.jsx         # Context-aware case AI chat interface
    │   │   ├── MultilingualPanel.jsx # Indian regional language translator
    │   │   ├── Navbar.jsx           # Sticky glass navigation header
    │   │   ├── PrecedentsSection.jsx # Cited cases list + summary modal
    │   │   ├── PredictivePanel.jsx  # Outcome probability meters & factors
    │   │   ├── SideBySideViewer.jsx # Resizable split-pane document reader
    │   │   ├── SimilarCases.jsx     # Semantic similarity matches
    │   │   ├── SummarySection.jsx   # Judicial headnote & plain summary
    │   │   └── TimelinePanel.jsx    # Chronological case event timeline
    │   ├── pages/
    │   │   ├── AnalysisPage.jsx     # Fetches dossier & mounts SideBySideViewer
    │   │   ├── JudgePage.jsx        # Judicial analytics & Recharts profile
    │   │   ├── SearchPage.jsx       # Multi-filter case repository search
    │   │   ├── UploadPage.jsx       # Drag-and-drop PDF upload & 8-step stepper
    │   │   └── WatchlistPage.jsx    # Legal alert watchlist with optimistic UI
    │   ├── services/
    │   │   └── api.js               # Centralized Axios API client
    │   ├── App.js                   # Route definitions & Toaster setup
    │   ├── index.css                # Tailwind v4 source, fonts, glass & scrollbars
    │   ├── tailwind-output.css      # Compiled Tailwind stylesheet
    │   └── index.js                 # ReactDOM root entry
    └── package.json
```

## Local Setup & Installation

### Prerequisites
* **Node.js** (v18+ recommended) & **npm**
* **Python** (v3.10+ recommended) & **pip**

### 1. Start the Backend (FastAPI)
Open a terminal in the project root:

```powershell
cd backend
.\venv\Scripts\activate
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

* Backend API will be live at `http://localhost:8000`
* Interactive Swagger/OpenAPI docs available at `http://localhost:8000/docs`

### 2. Start the Tailwind CSS Watcher
Open a **second terminal** in the frontend directory:

```powershell
cd legal-intelligence-frontend
npm install
npx @tailwindcss/cli -i ./src/index.css -o ./src/tailwind-output.css --watch
```

### 3. Start the React Frontend
Open a **third terminal** in the frontend directory:

```powershell
cd legal-intelligence-frontend
npm start
```

The application will open automatically in your browser (typically `http://localhost:3000` or `http://localhost:3001`).

## Scalability & Future Roadmap

* **Background Task Queues:** Offload 500+ page judgment processing to **Celery + Redis** workers with **WebSockets** or Server-Sent Events (SSE) for live, real-time pipeline progress instead of timed UI simulation.
* **Vector Database Integration:** Index judgment chunks in **pgvector / Pinecone / Qdrant** to power sub-second semantic similarity search and grounded RAG citations for LAWbot.
* **Authentication & Multi-Tenancy:** Implement JWT/OAuth2 user authentication so advocates can maintain private case workspaces, saved annotations, and personalized watchlists.
* **Automated Alert Dispatch:** Connect the Watchlist to a background cron/event worker that sends email or webhook notifications whenever newly indexed judgments match tracked IPC/CrPC sections.
