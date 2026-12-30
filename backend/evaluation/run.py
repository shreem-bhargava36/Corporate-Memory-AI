"""Evaluate the actual retrieval function on an isolated, offline corpus."""
import asyncio
import csv
import json
import os
import re
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
FIXTURES = [
    {"title": "Evaluation cutover memo A", "project": "Evaluation only",
     "category": "Memo", "text": "Cutover memo A proposes the platform release date of 12 June. The proposal awaits approval."},
    {"title": "Evaluation cutover memo B", "project": "Evaluation only",
     "category": "Memo", "text": "Cutover memo B proposes the platform release date of 19 June. No final approval is recorded."},
]


def unique_titles(hits, k):
    return list(dict.fromkeys(h["title"] for h in hits))[:k]


def baseline(query, docs, chunks, k):
    # Reproduce the previous SQLite fallback's word overlap ranking.
    words = set(re.findall(r"[a-z0-9]{3,}", query.lower()))
    hits = []
    for doc in docs:
        for part, _ in chunks(doc["text"]):
            tokens = set(re.findall(r"[a-z0-9]{3,}", part.lower()))
            score = len(words & tokens) / max(1, len(words))
            if score:
                hits.append({"title": doc["title"], "text": part, "score": score})
    return sorted(hits, key=lambda h: h["score"], reverse=True)[:k]


def words(text):
    return set(re.findall(r"[a-z0-9]{3,}", text.lower()))


def measure(question, expected, hits, k, main, improved=False):
    titles = unique_titles(hits, k)
    relevant = set(expected)
    found = set(titles) & relevant
    first = next((i for i, title in enumerate(titles, 1) if title in relevant), None)
    answer_hits = main.answer_evidence(question, hits) if improved else hits
    answer = main.demo_answer(question, answer_hits)
    context = " ".join(h["text"] for h in answer_hits[:3])
    answer_words = words(answer)
    question_words = words(question)
    # These lexical proxies require human review and do not establish factual faithfulness.
    return {
        "titles": titles,
        "precision_at_k": len(found) / k if relevant else None,
        "recall_at_k": len(found) / len(relevant) if relevant else None,
        "reciprocal_rank": 1 / first if first else 0 if relevant else None,
        "hit_at_k": int(bool(found)) if relevant else None,
        "missing_question_returned_context": bool(hits) if not relevant else None,
        "missing_question_abstained": not bool(answer_hits) if not relevant else None,
        "faithfulness_word_overlap_proxy": len(answer_words & words(context)) / max(1, len(answer_words)),
        "answer_relevancy_word_overlap_proxy": len(answer_words & question_words) / max(1, len(question_words)),
        "context_relevancy_proxy": len(found) / max(1, len(titles)) if relevant else None,
        "citation_accuracy_proxy": len(found) / len(titles) if titles and relevant else None,
    }


def main():
    with tempfile.TemporaryDirectory() as tmp:
        os.environ["DATABASE_PATH"] = str(Path(tmp) / "eval.db")
        os.environ["UPLOAD_DIR"] = str(Path(tmp) / "uploads")
        os.environ["CHROMA_DIR"] = str(Path(tmp) / "chroma")
        os.environ["JWT_SECRET"] = "evaluation-only-local-value"
        import main as app
        app.get_collection = lambda: None
        app.GEMINI_KEY = ""
        docs = app.DEMO_DOCS + FIXTURES
        with app.connect() as conn:
            for i, doc in enumerate(docs):
                conn.execute(
                    "INSERT INTO documents(id,title,project,category,extracted_text,created_at) VALUES(?,?,?,?,?,?)",
                    (str(i), doc["title"], doc["project"], doc["category"], doc["text"], app.now()),
                )
        questions = [json.loads(line) for line in (HERE / "questions.jsonl").read_text(encoding="utf-8").splitlines() if line.strip()]
        rows = []
        for question in questions:
            q = question["question"]
            results = {
                "baseline": baseline(q, docs, app.chunks, 5),
                "improved": app.retrieve(q, 5),
            }
            rows.append({**question, **{name: measure(q, question["expected_titles"], hits, 5, app, name == "improved") for name, hits in results.items()}})
        metrics = [k for k in rows[0]["improved"] if k != "titles"]
        summary = {}
        for name in ("baseline", "improved"):
            summary[name] = {}
            for metric in metrics:
                values = [r[name][metric] for r in rows if r[name][metric] is not None]
                summary[name][metric] = round(sum(values) / len(values), 4) if values else None
        output = {"configuration": "Offline SQLite retrieval, K=5, no Gemini or Chroma; two evaluation-only conflicting memos.", "questions": len(rows), "summary": summary, "results": rows}
        (HERE / "results.json").write_text(json.dumps(output, indent=2, ensure_ascii=False), encoding="utf-8")
        with (HERE / "results.csv").open("w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(["question", "kind", "system", *metrics])
            for row in rows:
                for name in ("baseline", "improved"):
                    writer.writerow([row["question"], row["kind"], name, *[row[name][m] for m in metrics]])
        print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
