FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DATABASE_PATH=/data/corporate_memory.db \
    UPLOAD_DIR=/data/uploads \
    CHROMA_DIR=/data/chroma

WORKDIR /app

# The Render Docker context is explicitly set to backend/ in render.yaml.
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy the complete backend so future modules and runtime configuration ship too.
# backend/.dockerignore excludes local environments, databases, uploads, and secrets.
COPY . ./

EXPOSE 10000

# Render supplies PORT at runtime (normally 10000). The fallback keeps the image runnable locally.
CMD ["sh", "-c", "exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-10000}"]
