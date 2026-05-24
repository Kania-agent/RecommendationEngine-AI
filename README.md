# RecommendationEngine-AI

![RecommendationEngine-AI banner](assets/banner.png)

> **Powered by MiMo** — built on top of Xiaomi's [MiMo](https://platform.xiaomimimo.com) reasoning models for intelligent user modeling and personalized recommendations.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Powered by MiMo](https://img.shields.io/badge/Powered%20by-MiMo-ff6b35.svg)](https://platform.xiaomimimo.com)

---

## Why MiMo

Recommendation systems traditionally rely on collaborative filtering or content-based approaches, each with well-known limitations. Collaborative filtering suffers from the cold-start problem — new users and new items get poor recommendations. Content-based methods get trapped in filter bubbles, recommending more of the same. MiMo V2.5 brings reasoning capabilities that can synthesize sparse user signals with rich item metadata and contextual information to produce recommendations that are both relevant and serendipitous.

MiMo's chain-of-thought reasoning enables a deeper form of user modeling. Instead of treating a user as a vector of interaction weights, MiMo reasons about *why* a user interacted with certain items — was it a gift for someone else? A one-time curiosity? A genuine preference? This distinction matters enormously for recommendation quality. A user who bought a children's toy shouldn't be assumed to want more toys; MiMo can infer the gifting context from patterns that traditional models miss.

The model also excels at explanation generation — a critical feature for user trust and regulatory compliance. When MiMo recommends an item, it can articulate the reasoning: "Because you enjoyed X and Y, and users with similar preferences also liked Z." This transparency isn't just nice-to-have; it's increasingly required by regulations like GDPR's right to explanation for automated decision-making.

---

## Token Consumption

| Agent | Model | Tokens/run | Frequency | Daily/user |
|---|---|---|---|---|
| User Profiler | MiMo V2.5 | 2,500 | Per session | ~25,000 |
| Item Ranker | MiMo V2.5 | 4,000 | Per request | ~40,000 |
| Explanation Generator | MiMo V2.5 | 1,800 | Per recommendation | ~18,000 |

---

## What it does

RecommendationEngine-AI builds rich user profiles from interaction data (clicks, purchases, views, ratings), matches them against a catalog of items, and generates ranked, personalized recommendations with natural-language explanations. It supports e-commerce, content, and marketplace use cases with real-time serving via REST API.

---

## Why this exists

Most recommendation engines are either too simple (popularity-based or basic collaborative filtering) or too complex to maintain (custom deep learning pipelines requiring ML engineering teams). RecommendationEngine-AI provides production-grade personalization powered by MiMo's reasoning capabilities, accessible through a straightforward API — no ML expertise required to deploy and operate.

---

## Features

- **Hybrid recommendations** — combines collaborative, content-based, and contextual signals
- **Cold-start handling** — MiMo reasons about new users/items from minimal data
- **Natural language explanations** — every recommendation comes with a human-readable reason
- **Real-time personalization** — updates user profiles as interactions happen
- **A/B testing built-in** — split traffic between recommendation strategies
- **Diversity controls** — tune the balance between relevance and exploration
- **Multi-catalog support** — handle multiple product/content catalogs simultaneously
- **Privacy-aware** — GDPR-compliant data handling and right-to-explanation
- **Session-aware recommendations** — adapts to in-session behavior shifts
- **Similarity search** — find items similar to a given product or content piece

---

## Tech Stack

- **Python 3.11+** — core runtime
- **MiMo V2.5** — user modeling and recommendation reasoning via Xiaomi API
- **FastAPI** — high-performance REST API
- **Redis** — real-time feature store and caching
- **PostgreSQL** — user profiles and catalog storage
- **Apache Kafka** — event streaming for user interactions
- **scikit-learn** — candidate generation models
- **Docker & Kubernetes** — deployment

---

## Quickstart

```bash
# Clone and install
git clone https://github.com/yuroo-shield/RecommendationEngine-AI.git
cd RecommendationEngine-AI
pip install -e ".[dev]"

# Set your MiMo API key
export MIMO_API_KEY="your-key-here"

# Start dependencies
docker-compose up -d postgres redis kafka

# Import a product catalog
recengine catalog import \
  --file products.csv \
  --name "main-store"

# Start the recommendation API
recengine serve --port 8080

# Get recommendations via API
curl http://localhost:8080/api/v1/recommend \
  -H "Content-Type: application/json" \
  -d '{"user_id": "u_123", "catalog": "main-store", "count": 10, "explain": true}'

# Find similar items
curl http://localhost:8080/api/v1/similar \
  -H "Content-Type: application/json" \
  -d '{"item_id": "prod_456", "count": 5}'
```

---

## Project Structure

```
RecommendationEngine-AI/
├── assets/
│   └── banner.png
├── recengine/
│   ├── __init__.py
│   ├── profiler.py        # MiMo-powered user profiling
│   ├── ranker.py          # Recommendation ranking engine
│   ├── explainer.py       # Natural language explanation generation
│   ├── candidates.py      # Candidate item generation
│   ├── diversity.py       # Diversity and exploration controls
│   ├── similarity.py      # Item similarity search
│   ├── api.py             # FastAPI REST endpoints
│   └── config.py          # Configuration management
├── catalog/
│   ├── importer.py        # Catalog data ingestion
│   ├── indexer.py         # Item indexing and search
│   └── models.py          # Catalog data models
├── events/
│   ├── consumer.py        # Kafka event consumer
│   └── processor.py       # Real-time profile updates
├── tests/
│   ├── test_ranker.py
│   ├── test_profiler.py
│   ├── test_explainer.py
│   └── conftest.py
├── docker-compose.yml
├── pyproject.toml
└── README.md
```

---

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines. Run the test suite before submitting PRs:

```bash
# Run tests
pytest tests/ -v

# Run with coverage
pytest tests/ --cov=recengine --cov-report=html
```

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
