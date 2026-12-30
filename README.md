# Corporate Memory AI

Corporate Memory AI connects company documents and project records to a searchable workspace. It helps teams find supporting passages, revisit decisions, and see where documentation is missing.

## What works

- A database-backed dashboard with workspace counts, recent activity, and project document coverage
- A knowledge vault for PDF, DOCX, TXT, and Markdown files
- An assistant with source excerpts, optional Gemini answers, and an offline evidence summary
- Projects, document metadata, activity records, and insights
- A searchable graph of projects, documents, departments, tags, and decision statements found in records
- A responsive [Get App page](/get-app) with browser installation where supported

The workspace starts empty. An administrator can explicitly load the fictional sample workspace for a demonstration. Existing records are retained when upgrading.

## Architecture

```mermaid
flowchart LR
  UI[React and TypeScript on Vercel] --> API[FastAPI on Render]
  API --> DB[(SQLite)]
  API --> Files[Uploaded files]
  API --> Vector[(Chroma)]
  API --> Gemini[Gemini when configured]
```

The frontend calls the API for workspace data. The backend extracts document text, stores metadata and text in SQLite, and indexes chunks in Chroma when available. Retrieval combines keyword ranking and vector ranking. Without Chroma, keyword retrieval remains available. With Gemini configured, retrieved excerpts are sent to the model for an answer. Without it, the assistant displays an evidence summary.

The database contains users, documents, projects, chat history, and audit entries. Project coverage means the share of projects with at least one linked document. Collections count distinct document categories. Departments count distinct assigned departments.

## Run locally

Install Python 3.11 or newer and Node.js 20 or newer. From the repository root, open two PowerShell terminals.

Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn main:app --reload --port 8000
```

Frontend

```powershell
cd frontend
npm ci
npm run dev
```

Open [the local app](http://localhost:5173), [Get App](http://localhost:5173/get-app), or [API docs](http://localhost:8000/docs). Register the intended administrator first. Subsequent accounts receive the Employee role.

## Configuration

Backend variables are read from the environment or `backend/.env`.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Optional backend Gemini key |
| `GEMINI_MODEL` | Model name supported by your Gemini account |
| `DATABASE_PATH` | SQLite file location |
| `UPLOAD_DIR` | Uploaded originals directory |
| `CHROMA_DIR` | Chroma storage directory |
| `JWT_SECRET` | Session signing configuration |
| `CORS_ORIGINS` | Comma separated frontend origins |
| `MAX_UPLOAD_MB` | Maximum upload size in MB |
| `CHUNK_SIZE` and `CHUNK_OVERLAP` | Chunk sizes in characters |
| `PORT` | Backend listening port supplied by Render |

The frontend uses `VITE_API_URL` at build time. For the deployed backend, set it to `https://corporate-memory-ai-1.onrender.com/api`. Local development defaults to `http://localhost:8000/api`.

## Document and answer flow

1. Upload a supported file and provide project and category metadata.
2. The backend extracts text, identifies duplicate file content, and saves the original.
3. Text is split into overlapping chunks. PDF extraction adds page markers.
4. Search ranks accessible chunks using keyword and available vector scores.
5. The assistant returns source names and excerpts. Gemini can synthesize an answer from the retrieved context.

Graph links come from stored metadata, explicit project mentions, and simple decision phrase extraction. These rules can miss decisions or misclassify statements. Open the source document to verify each connection.

## Deployment

For Render, use the repository branch `main`, Docker environment, root directory `backend`, Dockerfile path `Dockerfile`, and health path `/api/health`. The container listens on `0.0.0.0` using Render's `PORT`. Set the storage paths to `/data/corporate_memory.db`, `/data/uploads`, and `/data/chroma`. Set `CORS_ORIGINS` to `https://corporate-memory-ai.vercel.app`. Configure the Gemini and session variables in Render.

For Vercel, set the project root to `frontend`, build command `npm run build`, output directory `dist`, and `VITE_API_URL` as shown above. The included rewrite serves `/get-app` through the React app. Redeploy after changing build variables.

Render free web services have ephemeral storage. Accounts, uploads, and indexes may disappear on restart or redeploy. A paid persistent disk mounted at `/data` is needed for these files to survive. A disk is not supplied by the Docker image. For longer lived deployments, consider managed database and object storage.

## API and verification

The interactive API documentation is available at `/docs`. Main routes include `/api/health`, `/api/dashboard`, `/api/documents`, `/api/documents/upload`, `/api/search`, `/api/chat`, `/api/projects`, `/api/graph`, and `/api/insights`.

```powershell
python backend/tests/test_workspace.py
python backend/evaluation/run.py
Push-Location frontend
npm run build
Pop-Location
```

Use the backend virtual environment for the Python commands. Install test dependencies with `python -m pip install -r backend/requirements-dev.txt` from the repository root. The integration tests use a temporary database and offline retrieval. The [evaluation report](backend/evaluation/REPORT.md) explains the 51 question comparison and its limits. Results are saved as [JSON](backend/evaluation/results.json) and [CSV](backend/evaluation/results.csv).

## Demo workflow

1. Create an account and inspect the empty dashboard.
2. Upload a document and assign it to a project, or explicitly load the fictional sample workspace from Settings as an administrator.
3. Ask a question, open the cited source, and inspect the excerpt.
4. Explore project coverage, graph connections, insights, and activity.
5. Open `/get-app` to see installation options on a supported browser.

## Limitations and future work

This is a portfolio application with one shared workspace. It has not received an independent security review. The graph uses rules and does not reliably extract every person, task, or relationship. Insights use a limited set of patterns. Offline answers are excerpts, and model answers can still contain errors. The evaluation does not establish production answer quality. The Get App preview is an illustration. Real screenshots and broader browser tests remain to be added.

Next steps include independent evaluation, stronger evidence and contradiction handling, richer structured decision extraction, persistent managed storage, and more automated UI coverage.
