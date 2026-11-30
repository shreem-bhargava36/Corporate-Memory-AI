# Corporate Memory AI

An exhibition-ready local demonstration of enterprise knowledge management and evidence-grounded AI. It uses a fictional Nexora Technologies workspace and fictional sample projects and documents. Do not upload confidential company records.

## What is included

- Dashboard, AI Knowledge Assistant, Knowledge Vault, Projects & Memory, Insights, Knowledge Graph, Audit Logs, and Settings.
- FastAPI backend with SQLite persistence, PDF/DOCX/TXT/Markdown extraction, duplicate detection, document reprocessing, and metadata editing.
- Retrieval from stored document chunks with ChromaDB when available and SQLite lexical retrieval as an offline fallback.
- Answers show source titles and excerpts. With no Gemini key, responses use an offline evidence-summary demo mode. With a Gemini key, retrieved excerpts are sent to Gemini for grounded generation.
- Registration and sign-in with hashed passwords, signed 12-hour bearer sessions, Admin/Employee roles, per-document workspace/private visibility, and user-scoped chat history.
- Admin project editing, demo workspace loading, audit view, and document access management.

## Requirements

- Python 3.10 or newer
- Node.js 20 or newer

## Run on Windows with PowerShell

Open two PowerShell terminals in this project folder.

### Terminal 1: API

```powershell
cd "C:\Users\shree\Documents\Codex\2026-11-25\files-pasted-by-the-user-project\backend"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn main:app --reload --port 8000
```

If PowerShell blocks activation, run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in that terminal, then activate again. API docs: <http://localhost:8000/docs>.

### Terminal 2: web app

```powershell
cd "C:\Users\shree\Documents\Codex\2026-11-25\files-pasted-by-the-user-project\frontend"
npm install
npm run dev
```

Open <http://localhost:5173>. Register an account; the first account in a fresh local database becomes Admin. Later accounts are Employees. Use a valid email and a password of at least 10 characters. The API initializes fictional demo projects and documents automatically when its database is first created.

To open this project folder in VS Code from PowerShell:

```powershell
code "C:\Users\shree\Documents\Codex\2026-11-25\files-pasted-by-the-user-project"
```

## Exhibition walkthrough

1. Start both services and register the first account as Admin.
2. Open **AI Knowledge Assistant** and ask: “Why did the Atlas AI Pilot fail, and how can we avoid repeating those mistakes?”
3. Open the cited sources to inspect the extracted evidence.
4. Visit **Knowledge Vault** to upload a TXT, Markdown, PDF, or DOCX file; edit its metadata and access setting; then ask a question about it.
5. Visit **Projects & Memory** to inspect the fictional projects or add project objectives, team members, decisions, lessons, and events.
6. Show **Intelligence & Insights**, **Knowledge Graph**, and **Activity & Audit Logs**.

## Optional Gemini mode

Edit `backend/.env` and set `GEMINI_API_KEY` to a valid key. Restart the API. The health endpoint reports the selected mode. Excerpts retrieved for a question are sent to Google Gemini when the key is configured. Keep sensitive data out of this student demo.

Other settings include `GEMINI_MODEL`, `DATABASE_PATH`, `UPLOAD_DIR`, `CHROMA_DIR`, `MAX_UPLOAD_MB`, `JWT_SECRET`, and `CORS_ORIGINS`. Defaults are suitable for local use. Keep `.env` private; never commit real keys.

## Deploy the backend to Render with Docker

The backend is a monolith at `backend/main.py`; its ASGI application is `app`. Its dependency file and Dockerfile are both inside `backend/`. The Dockerfile copies paths relative to its build context, so Render must use `backend/` as both the service root and Docker build context. The repository includes `render.yaml` to declare those settings explicitly. The previous `COPY ... not found` error means the deploy actually ran with a context that did not contain `requirements.txt` at its root (for example, the repository root rather than `backend/`), or it used stale service settings. Docker `COPY` sources are resolved against the build context, not against the Dockerfile's directory.

For the existing Render web service, set:

| Render setting | Value |
| --- | --- |
| Repository / branch | `shreem-bhargava36/Corporate-Memory-AI` / `main` |
| Language | Docker |
| Root Directory | `backend` |
| Dockerfile Path | `Dockerfile` |
| Docker Context Directory | `.` (relative to Root Directory; if this field is available) |
| Health Check Path | `/api/health` |

If the dashboard does not expose Docker Context Directory, the default context is the service Root Directory. Confirm the saved Root Directory is `backend`, then deploy the latest commit. Alternatively, use the repository root as the context by leaving Root Directory blank and setting Dockerfile Path to `backend/Dockerfile`, but the Dockerfile must then be rewritten to use `backend/requirements.txt`; do not mix those two path configurations. The included Blueprint uses the recommended `backend/` context.

Set these service environment variables in Render (or let the included Blueprint create the non-secret values):

| Variable | Value |
| --- | --- |
| `DATABASE_PATH` | `/data/corporate_memory.db` |
| `UPLOAD_DIR` | `/data/uploads` |
| `CHROMA_DIR` | `/data/chroma` |
| `CORS_ORIGINS` | The exact deployed frontend origin, e.g. `https://your-frontend.onrender.com` (comma-separated origins if needed; no trailing slash) |
| `GEMINI_API_KEY` | Optional Gemini key; enter it in Render's secret environment variable UI, never in Git |
| `GEMINI_MODEL` | `gemini-3.8-flash` or another supported model |
| `JWT_SECRET` | A private random value; generate locally with `python -c "import secrets; print(secrets.token_urlsafe(48))"` and paste it into Render |
| `MAX_UPLOAD_MB` | `20` |

Render supplies `PORT` at runtime. The container starts `uvicorn main:app` on `0.0.0.0:$PORT` (fallback port `10000`), and `/api/health` is the health endpoint. If the frontend is deployed separately, set its build-time `VITE_API_URL` to `https://<your-backend>.onrender.com/api`, then rebuild/redeploy the frontend. Set `CORS_ORIGINS` to that frontend's origin.

The database, uploaded originals, Chroma index, and generated JWT secret all live under `/data` in the container. Render's filesystem is otherwise ephemeral. Free web services do not support persistent disks, so uploads, accounts, and indexes can disappear after a restart or deploy; free services may also sleep when idle. For persistent local-file storage, attach a paid Render disk mounted at `/data`. For a longer-lived deployment, use managed database/object storage and a vector store or keep Chroma on the persistent disk. The Docker image itself does not make data persistent.

You can verify a successful deploy by opening `https://<your-backend>.onrender.com/api/health` and `https://<your-backend>.onrender.com/docs`. Health should return JSON with `status: "ok"` and the active AI mode.

## Verify the build

From the project root:

```powershell
python -m py_compile backend\main.py
Push-Location frontend
npm run build
Pop-Location
```

## Project structure

```text
backend/   FastAPI API, database and document processing
frontend/  Vite, React and TypeScript application
data/      Local SQLite database, uploaded files and vector index (created at runtime)
```

## Scope and limitations

This is a local student exhibition build, not a production security certification. It has not had an independent security review, malware scanning, encryption-at-rest setup, or multi-tenant deployment review. The first account receives Admin rights, so register the intended Admin first. ChromaDB may fall back to SQLite lexical retrieval if its optional vector dependencies are unavailable. Gemini is optional and its output depends on the configured provider and model. Demo company data is fictional.
