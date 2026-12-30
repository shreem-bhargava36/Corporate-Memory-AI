# Retrieval evaluation

Run `python backend/evaluation/run.py` from the repository root using the backend environment. The script creates a temporary SQLite database, runs the application retrieval function, and writes `results.json` and `results.csv`.

## Setup

The 51 questions use eight fictional sample documents and two conflicting cutover memos created only for evaluation. The comparison uses the previous SQLite word overlap ranking as the baseline and the current BM25 ranking as the improved system. Both run with K = 5. Chroma and Gemini are disabled for this repeatable offline run. The results do not measure live semantic retrieval or model answer quality.

## Results

| Metric | Baseline | Improved |
| --- | ---: | ---: |
| Precision at 5 | 0.2348 | 0.2348 |
| Recall at 5 | 0.9928 | 0.9928 |
| Mean reciprocal rank | 0.9511 | 0.9783 |
| Hit rate at 5 | 1.0000 | 1.0000 |
| Missing questions returning context | 1.0000 | 1.0000 |
| Missing questions with answer abstention | 0.0000 | 0.8000 |
| Faithfulness word overlap proxy | 0.8274 | 0.6180 |
| Answer relevancy word overlap proxy | 0.6160 | 0.5283 |
| Context relevancy proxy | 0.3072 | 0.4083 |
| Citation accuracy proxy | 0.3072 | 0.4083 |

Retrieval metrics use expected document titles and unique titles in the returned passages. Missing questions are excluded from those four metrics. Context and citation proxies compare returned titles with expected titles. Answer proxies compare words in the offline excerpt summary with the context or question. They cannot establish factual accuracy or judge whether a claim is supported.

The improved ranking puts relevant records earlier in this small corpus. Both systems still retrieve context for every missing-answer question. The answer filter abstained on four of five missing questions and missed the vendor contract question. It checks word overlap and requires explicit dates or amounts for certain questions. The answer overlap proxies include abstentions, which can lower those scores. The conflicting memos are included to inspect retrieval of both proposals, not to prove that the assistant resolves contradictions. The evaluation needs a larger, independently labeled corpus and manual review before making quality claims.

## Manual review

For each sampled answer, check each claim against the cited passage, confirm that the answer addresses the question, and check whether missing or conflicting information is disclosed. Record the question, source, reviewer, verdict and notes. No manual review scores have been collected yet.
