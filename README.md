# VideoQuery

**Ask anything about any YouTube video.**

VideoQuery is a full-stack YouTube Video Question Answering application powered by **Retrieval-Augmented Generation (RAG)**. Paste a YouTube link, ask a question, and get grounded, transcript-backed answers generated with **Google Gemini**, **LangChain**, and **FAISS**.

---

## Features

- **Grounded video Q&A** — Answers are generated strictly from the video's transcript context using a LangChain RAG pipeline.
- **Clean, responsive SaaS UI** — Built with React, TypeScript, Vite, Tailwind CSS, and Lucide icons with inline URL/question validation, loading states, copy-to-clipboard, and friendly error handling.
- **Three-tier architecture** — Decoupled React frontend, Node.js/Express TypeScript API gateway, and Python FastAPI GenAI microservice.
- **Long-video friendly** — Uses `chunk_size=3500` with `chunk_overlap=350`, batched embedding requests (`batch_size=20`), explicit HTTP timeouts, and single-wait handling for Gemini Free Tier rate limits (`429 RESOURCE_EXHAUSTED`).
- **Structured validation & error handling** — Zod request validation on the Express API and clear status code propagation (`400`, `429`, `502`, `504`) without exposing stack traces to users.

---

## Architecture

```mermaid
flowchart LR
    U["User (Browser)"] --> FE["Frontend\nReact + TypeScript + Vite\n:5173"]
    FE -->|"POST /api/genai/ask"| BE["Backend API\nNode.js + Express + TS\n:5000"]
    BE -->|"Fetch transcript"| YT["YouTube\n(youtube-transcript-plus)"]
    BE -->|"POST /api/rag/ask"| AI["GenAI Service\nPython + FastAPI\n:8000"]
    AI --> LC["LangChain RAG Pipeline\nSplit → Embed → FAISS → Retrieve → Prompt"]
    LC --> G["Google Gemini API\ngemini-embedding-001\ngemini-2.5-flash"]
```

### Request flow

1. The frontend sends `{ videoUrl, question }` to `POST http://localhost:5000/api/genai/ask`.
2. Express validates the payload with Zod, extracts the video ID, and fetches the transcript via `youtube-transcript-plus`.
3. Express forwards `{ transcript, video_id, video_url, question }` to the FastAPI service at `POST /api/rag/ask`.
4. FastAPI executes the RAG pipeline:
   - Wraps the transcript in a LangChain `Document` with video metadata.
   - Splits it with `RecursiveCharacterTextSplitter` (`chunk_size=3500`, `chunk_overlap=350`).
   - Embeds chunks in batches using `gemini-embedding-001` (`RETRIEVAL_DOCUMENT`).
   - Builds an in-memory **FAISS** vector store and retrieves the top `k=4` relevant chunks (`RETRIEVAL_QUERY`).
   - Constructs the grounded prompt and invokes `gemini-2.5-flash`.
5. FastAPI returns the generated answer to Express, which returns it to the frontend for display.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS 4, Lucide React |
| **Backend** | Node.js, Express 5, TypeScript, Zod, CORS, `youtube-transcript-plus` |
| **GenAI Service** | Python 3.13, FastAPI, Uvicorn, LangChain, FAISS, `langchain-google-genai` |
| **AI Models** | `gemini-embedding-001` (3,072-dim embeddings), `gemini-2.5-flash` (generation) |

---

## Project Structure

```text
VideoQuery/
├── frontend/                         # React + Vite + TypeScript client (:5173)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx            # Brand header & tagline
│   │   │   ├── QuestionForm.tsx      # URL & question inputs with validation
│   │   │   ├── LoadingState.tsx      # Animated analysis indicator
│   │   │   ├── AnswerCard.tsx        # Formatted answer, copy & YouTube link
│   │   │   └── ErrorAlert.tsx        # Dismissible user-friendly error banner
│   │   ├── services/
│   │   │   └── videoQueryApi.ts      # Fetch API client using VITE_API_URL
│   │   ├── types/
│   │   │   └── api.ts                # Request/response TypeScript types
│   │   ├── utils/
│   │   │   └── youtube.ts            # YouTube URL parser & validator
│   │   ├── App.tsx                   # Main app layout & state management
│   │   ├── index.css                 # Tailwind v4 & styling
│   │   └── main.tsx                  # Entry point
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                          # Node.js + Express + TypeScript API (:5000)
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── genai.controller.ts   # Orchestrates transcript + GenAI call
│   │   │   └── video.controller.ts   # Transcript extraction handler
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts       # Centralized Zod & HTTP error handler
│   │   │   ├── requestLogger.ts      # Request logging middleware
│   │   │   └── validateRequest.ts    # Zod body validation middleware
│   │   ├── routes/
│   │   │   ├── genai.routes.ts       # POST /api/genai/ask
│   │   │   └── video.routes.ts       # POST /api/videos/process + Zod schemas
│   │   ├── services/
│   │   │   ├── genai-service.ts      # HTTP client to FastAPI with timeout
│   │   │   ├── transcript.service.ts # YouTube transcript fetcher
│   │   │   └── video.service.ts      # YouTube URL validation helper
│   │   └── app.ts                    # Express app setup
│   ├── server.ts                     # Server entrypoint
│   ├── package.json
│   └── tsconfig.json
│
└── genai-service/                    # Python + FastAPI RAG microservice (:8000)
    ├── services/
    │   ├── document_service.py       # LangChain Document builder
    │   ├── text_splitter_service.py  # RecursiveCharacterTextSplitter (3500/350)
    │   ├── embedding_service.py      # Gemini embeddings, batching & 429 wait
    │   ├── vector_store_service.py   # FAISS index & retriever (k=4)
    │   ├── prompt_service.py         # Grounded QA prompt template
    │   ├── llm_service.py            # ChatGoogleGenerativeAI (gemini-2.5-flash)
    │   ├── generation_service.py     # Direct LLM invocation helper
    │   └── rag_chain_service.py      # LCEL RAG chain
    ├── main.py                       # FastAPI app & endpoints
    ├── requirements.txt
    └── .env                          # Local GOOGLE_API_KEY (not committed)
```

---

## Prerequisites

- **Node.js** v18+ (tested on v22) and **npm**
- **Python** 3.10+ (tested on 3.13)
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

---

## Environment Variables

### `genai-service/.env`

```env
GOOGLE_API_KEY=your_gemini_api_key_here
```

### `frontend/.env`

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

### `backend/` (optional)

Defaults are used when omitted:

```env
PORT=5000
GENAI_SERVICE_URL=http://127.0.0.1:8000
```

> **Note:** Never commit `.env` files or API keys to version control.

---

## Getting Started

Run the three services in separate terminals.

### 1. Start the GenAI Service (Python / FastAPI — port `8000`)

**Windows (PowerShell):**

```powershell
cd genai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pip install faiss-cpu langchain-community
uvicorn main:app --reload --port 8000
```

**macOS / Linux:**

```bash
cd genai-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pip install faiss-cpu langchain-community
uvicorn main:app --reload --port 8000
```

> On an existing `.venv` where packages are already installed, you only need to run `uvicorn main:app --reload --port 8000`.

Wait until you see: `Uvicorn running on http://127.0.0.1:8000`.

### 2. Start the Backend API (Node.js / Express — port `5000`)

```powershell
cd backend
npm install
npm run dev
```

Wait until you see: `VideoQuery server running on port 5000`.

For a production build:

```powershell
cd backend
npm run build
npm start
```

### 3. Start the Frontend (React / Vite — port `5173`)

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## API Reference

### Backend (`http://localhost:5000`)

#### `POST /api/genai/ask`

Extracts the transcript for a YouTube URL and answers a question using the RAG pipeline.

**Request body:**

```json
{
  "videoUrl": "https://www.youtube.com/watch?v=VIDEO_ID",
  "question": "What are the main concepts explained in this video?"
}
```

**Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Video question answered successfully",
  "data": {
    "success": true,
    "video_id": "VIDEO_ID",
    "question": "What are the main concepts explained in this video?",
    "answer": "Based on the provided transcript context..."
  }
}
```

**Error responses:**

| Status | Meaning |
| --- | --- |
| `400` | Validation error (invalid URL, unsupported hostname, empty question, or > 1,000 characters) |
| `429` | Gemini API rate limit exceeded |
| `502` | GenAI service unavailable or failed to generate an answer |
| `504` | GenAI service timed out (default timeout: `180s`) |

#### `POST /api/videos/process`

Extracts and returns the raw transcript segments for a YouTube URL.

**Request body:**

```json
{
  "videoUrl": "https://www.youtube.com/watch?v=VIDEO_ID"
}
```

### GenAI Service (`http://127.0.0.1:8000`)

- `GET /` — Health check (`{"message": "VideoQuery GenAI Service is running!"}`)
- `POST /api/rag/ask` — Runs the LangChain + FAISS + Gemini RAG pipeline on `{ transcript, video_id, video_url, question }`

---

## Usage Notes & Rate Limits

- **Supported URLs:** Standard `youtube.com/watch?v=...`, `m.youtube.com/watch?v=...`, and `youtu.be/...` links with captions/transcripts available.
- **Gemini Free Tier quotas:** `gemini-embedding-001` has Free Tier limits of **100 requests/minute** and **30,000 tokens/minute**.
  - Short and medium videos typically finish in **3–15 seconds**.
  - Very long videos (e.g., 2+ hours, > 30,000 transcript tokens) wait once for Google's quota reset window and typically complete in **~60–75 seconds**.

---

## Troubleshooting

- **`API_KEY_INVALID` after editing `.env`:** `uvicorn --reload` only watches `.py` files. Stop the process with `Ctrl+C` and restart `uvicorn main:app --reload --port 8000`.
- **`Unable to reach the VideoQuery backend` / `ECONNREFUSED`:** Make sure the backend (`:5000`) and GenAI service (`:8000`) have finished starting before submitting a request. On Windows, avoid clicking inside a PowerShell window running `node` (QuickEdit mode pauses output and freezes the server).
- **`429 RESOURCE_EXHAUSTED`:** Wait ~60 seconds before re-running long videos on the Gemini Free Tier, or upgrade your Google AI Studio quota.
- **No transcript available:** Confirm the YouTube video has captions enabled (manual or auto-generated).
- **`ModuleNotFoundError` for `faiss` or `langchain_community`:** Run `pip install faiss-cpu langchain-community` inside your activated `.venv` (both are used by `vector_store_service.py` even though they are not currently listed in `requirements.txt`).
- **Stale port on Windows:** Free a stuck port (e.g., `5000`) with `netstat -ano | findstr :5000` followed by `Stop-Process -Id <PID> -Force`.

---

## License

This project is intended for educational and personal use. Add a `LICENSE` file if you plan to distribute it under a specific open-source license.
