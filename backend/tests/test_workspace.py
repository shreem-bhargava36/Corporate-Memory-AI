"""Workspace integration tests using a temporary database and offline retrieval."""
import os
import io
import sys
import tempfile
import unittest
from pathlib import Path

TEMP = tempfile.TemporaryDirectory()
os.environ["DATABASE_PATH"] = str(Path(TEMP.name) / "test.db")
os.environ["UPLOAD_DIR"] = str(Path(TEMP.name) / "uploads")
os.environ["CHROMA_DIR"] = str(Path(TEMP.name) / "chroma")
os.environ["JWT_SECRET"] = "local-test-placeholder"
os.environ["GEMINI_API_KEY"] = ""
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import main as app
from fastapi.testclient import TestClient

app.get_collection = lambda: None
app.app.dependency_overrides[app.current_user] = lambda: {
    "id": "test-user", "email": "test@example.com", "role": "Admin"
}


class WorkspaceTests(unittest.TestCase):
    def setUp(self):
        with app.connect() as conn:
            for table in ("documents", "projects", "audit", "chat_history"):
                conn.execute(f"DELETE FROM {table}")
        self.client = TestClient(app.app)

    def tearDown(self):
        self.client.close()

    def test_empty_dashboard(self):
        data = self.client.get("/api/dashboard").json()
        self.assertEqual(data["documents"], 0)
        self.assertEqual(data["projects"], 0)
        self.assertIsNone(data["coverage_percent"])

    def test_upload_search_chat_and_graph(self):
        response = self.client.post(
            "/api/documents/upload",
            files={"file": ("migration.txt", b"Migration rollback requires a tested recovery plan.", "text/plain")},
            data={"project": "Migration", "department": "Engineering", "category": "Runbook"},
        )
        self.assertEqual(response.status_code, 200, response.text)
        search = self.client.post("/api/search", json={"query": "migration rollback"}).json()
        self.assertEqual(search["items"][0]["title"], "migration")
        answer = self.client.post("/api/chat", json={"query": "What does migration rollback require?"}).json()
        self.assertEqual(answer["sources"][0]["title"], "migration")
        self.assertIn("recovery plan", answer["answer"])
        graph = self.client.get("/api/graph").json()
        self.assertTrue(any(n["label"] == "Engineering" for n in graph["nodes"]))
        self.assertEqual(self.client.get("/api/dashboard").json()["documents"], 1)

    def test_project_coverage(self):
        response = self.client.post("/api/projects", json={"name": "Migration", "department": "Engineering"})
        self.assertEqual(response.status_code, 200, response.text)
        data = self.client.get("/api/dashboard").json()
        self.assertEqual(data["projects"], 1)
        self.assertEqual(data["coverage_percent"], 0)

    def test_chunk_overlap(self):
        pieces = app.chunks("word " * 200, size=100, overlap=20)
        self.assertGreater(len(pieces), 1)
        self.assertLess(pieces[1][1], len(pieces[0][0]))

    def test_missing_date_abstains(self):
        self.client.post(
            "/api/documents/upload",
            files={"file": ("pilot.txt", b"The pilot launch awaits approval.", "text/plain")},
        )
        answer = self.client.post("/api/chat", json={"query": "What date did the pilot launch?"}).json()
        self.assertEqual(answer["sources"], [])
        self.assertIn("couldn't find sufficient evidence", answer["answer"])

    def test_pdf_and_docx_extraction(self):
        import fitz
        from docx import Document
        pdf = fitz.open()
        pdf.new_page().insert_text((72, 72), "Platform release checklist")
        pdf_bytes = pdf.tobytes()
        pdf.close()
        doc = Document()
        doc.add_paragraph("Onboarding intake checklist")
        buf = io.BytesIO()
        doc.save(buf)
        for name, content in (("platform.pdf", pdf_bytes), ("onboarding.docx", buf.getvalue())):
            response = self.client.post("/api/documents/upload", files={"file": (name, content)})
            self.assertEqual(response.status_code, 200, response.text)
        result = self.client.post("/api/chat", json={"query": "Platform release checklist"}).json()
        self.assertEqual(result["sources"][0]["page"], 1)

    def test_decision_graph(self):
        self.client.post(
            "/api/documents/upload",
            files={"file": ("decision.txt", b"Decision: Adopt the shared checklist.\nOwner: Operations\nReason: Reduce delays", "text/plain")},
        )
        graph = self.client.get("/api/graph").json()
        decision = next(n for n in graph["nodes"] if n["kind"] == "decision")
        self.assertEqual(decision["attributes"]["Owner"], "Operations")
        self.assertTrue(any(e["source"] == decision["id"] and e["relation"] == "SUPPORTED_BY" for e in graph["edges"]))


if __name__ == "__main__":
    try:
        unittest.main()
    finally:
        TEMP.cleanup()
