# Élora — Customer AI Master Plan

Scope: Customer role only. Four integrated experiences, no standalone AI pages, no duplicate chatbots.

| Experience | Entry point | Built on |
|---|---|---|
| Smart Marketplace Search | existing `customer-search-results.html` | `SemanticProductSearch` (bge-m3 + keywords), `GET /Customer/api/search/products` |
| Smart Gift Finder | existing `customer-ai-recommendation.html` | existing `GiftRecommendationService` (Phase 2–5), shared AI styles |
| Élora AI Assistant (shopping + support) | one launcher on Customer pages (replaces the old floating gift link) | Phase 6 tools + dispatcher, `POST /Customer/api/ai/assistant/...` |
| AI Budget Planner | inside existing Create My Event flow | deterministic backend allocation over real products |

Stages: A Semantic Search → B Workflows/Security → C Design System → D Gift Finder → E Assistant → F Budget Planner → G Integration/Regression.

Models: gemma3:4b (language; no native tools → validated JSON + deterministic routing), bge-m3 (embeddings, 1024-d).
Approved schema change: one additive migration `20261210201147_ProductEmbeddings` (backup taken first). Any further migration needs approval.
