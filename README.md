# 🎯 RecommendationEngine-AI

> AI-driven product recommendation system with collaborative filtering, content-based matching, and personalized ranking — powered by MiMo V2.5

## Why This Exists

Every e-commerce platform, content site, and streaming service lives or dies by the quality of its recommendations. Show a user irrelevant products and they bounce. Recommend the right item at the right moment and you've created value for both the customer and the business. Yet building a recommendation engine from scratch requires deep expertise in linear algebra, graph theory, and machine learning — resources that most engineering teams simply don't have on hand.

RecommendationEngine-AI democratizes this capability. It implements the two foundational approaches to recommendations — collaborative filtering (what similar users liked) and content-based filtering (what matches this item's attributes) — then combines them through an intelligent ranking layer powered by MiMo V2.5. The result isn't just a list of "similar items"; it's a nuanced understanding of user intent, item affinity, and contextual relevance.

The system explains its reasoning. Every recommendation comes with a similarity score, a breakdown of why it was suggested (collaborative signal vs. content match), and confidence metrics. This transparency helps product teams tune the engine, debug unexpected recommendations, and build user trust through explainable AI.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                  RecommendationEngine-AI Pipeline               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐                                               │
│  │              │                                               │
│  │  User Data   │                                               │
│  │  Collector   │                                               │
│  │              │                                               │
│  └──────┬───────┘                                               │
│         │                                                       │
│         ├──────────────────────┐                                │
│         │                      │                                │
│         ▼                      ▼                                │
│  ┌──────────────┐    ┌──────────────┐                           │
│  │ Collaborative│    │   Content    │                           │
│  │   Filter     │    │   Filter     │                           │
│  │ (User-Item)  │    │ (Item-Item)  │                           │
│  └──────┬───────┘    └──────┬───────┘                           │
│         │                    │                                  │
│         └────────┬───────────┘                                  │
│                  │                                               │
│                  ▼                                               │
│         ┌──────────────┐    ┌──────────────┐                    │
│         │              │    │              │                    │
│         │  Ranking     │───▶│   Output     │                    │
│         │  Engine      │    │   Layer      │                    │
│         │              │    │              │                    │
│         └──────────────┘    └──────────────┘                    │
│                                                                 │
│  Input: User profiles + Item catalog                            │
│  Output: Ranked recommendations with explanations                │
└─────────────────────────────────────────────────────────────────┘
```

## Token Consumption Model

| Pipeline Stage            | Tokens per Run | Description                                           |
|---------------------------|----------------|-------------------------------------------------------|
| 👥 Collaborative Filter   | 400K           | User-item matrix, similarity computation, neighbor K  |
| 🏷️ Content Filter          | 300K           | Item feature extraction, attribute matching, TF-IDF   |
| 🏆 Ranking Engine         | 200K           | Merge signals, re-rank by relevance, apply diversity  |
| **Total**                 | **900K**       | End-to-end recommendation generation                  |

## Features

- **Product Cards** — Beautiful product displays with similarity scores and recommendation rationale
- **Collaborative Filtering** — "Users who bought X also bought Y" based on user-item interaction matrices
- **Content-Based Matching** — Attribute-level similarity between products using feature vectors
- **Hybrid Ranking** — Intelligent fusion of collaborative and content signals with tunable weights
- **User Profile Panel** — Viewing history, preference indicators, and personalized insights
- **Similarity Scoring** — Transparent 0–100% similarity metrics with contributing factor breakdowns
- **Explainable Recommendations** — Every suggestion includes a human-readable reason
- **E-Commerce Theme** — Professional storefront interface with polished product grid layouts

## Tech Stack

- **Frontend** — Vanilla HTML5 / CSS3 / JavaScript (ES6+)
- **Styling** — Custom e-commerce CSS with card layouts, hover effects, and product grids
- **Logic** — Client-side matrix factorization, cosine similarity, and ranking algorithms
- **AI Engine** — MiMo V2.5 by Nous Research
- **Deployment** — Static files, works in any modern browser

## Quick Start

```bash
# Clone the repository
git clone https://github.com/nousresearch/RecommendationEngine-AI.git
cd RecommendationEngine-AI

# Open directly in your browser
open index.html

# Or serve locally
python3 -m http.server 8080
# Visit http://localhost:8080
```

## Project Structure

```
RecommendationEngine-AI/
├── index.html          # E-commerce UI with product grid & user profile
├── style.css           # Storefront theme with card animations & layouts
├── app.js              # Filtering engine, ranking logic, & recommendation API
└── README.md           # This file
```

---

> Built with MiMo V2.5 — [Nous Research](https://nousresearch.com)
