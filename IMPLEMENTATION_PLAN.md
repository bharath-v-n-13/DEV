# Funnel Growth AI System - Implementation Plan

## 1. Executive Summary
This project aims to build a **Strategic Account Profiler & Prospect Intelligence Engine** that solves "Funnel Growth" challenges. It moves away from manual prospecting to an AI-driven approach using:
- **ICP Builder**: To define who we should target based on data.
- **Look-Alike Discovery**: To find statistically similar companies.
- **Buying Signals**: To answer "Why now?".
- **RAG Explanation**: To give sales reps confidence in the leads.

## 2. Phase 1: Foundation (Current Focus)
**Goal**: Establish the data model and UI for the Core Components.

### 2.1 Data Model Enhancements (Supabase)
We need to evolve the simple `prospects` table into a relational model closer to a knowledge graph.
- `accounts`: Core company data.
- `icp_definitions`: Storing different profiles (e.g., "Mid-Market Fintech").
- `signals`: Buying signals linked to accounts.
- `opportunities`: Potential deals linked to accounts.

### 2.2 Component 1: ICP Builder UI
- **New Page**: `/icp-builder`
- **Features**:
    - Input form for "Closed-Won Attributes".
    - AI-generated "Ideal Customer Profile" summary.
    - Save/Load ICP definitions.

### 2.3 Component 2: Prospect Discovery & Enrichment (Upgrade)
- **Refinement**: Update `/api/enrich` to use the *active* ICP definition for scoring.
- **Signal Detection**: Integrate real news/signal simulation (or actual API if available) into the enrichment process.
- **Look-alike**: Implement a vector-based similarity search (using `pgvector` in Supabase) to find companies similar to "Best Customers".

### 2.4 Component 4: RAG-based Explanation UI
- **Location**: "Lead Details Sheet" (already partially exists).
- **Enhancement**: Show the "Why this account?" reasoning clearly.
    - Match score breakdown.
    - Detected signals timeline.
    - "Recommended Outreach" draft.

## 3. Technology Alignment
- **Frontend**: Next.js 16 + Tailwind CSS (Glassmorphism/Premium UI).
- **Backend**: Supabase (Postgres + Vector).
- **AI**: Gemini 1.5 Flash (fast, structured JSON output).
- **Graph**: We will simulate the Knowledge Graph using Relational + Vector connections in Postgres for the MVP to avoid infrastructure overhead (TigerGraph can be added later if scale dictates).

## 4. Immediate Next Steps
1.  **Create ICP Builder Page**: Allow users to define the target.
2.  **Update Database Schema**: Add `icp_definitions` and `signals` tables.
3.  **Upgrade Enrichment Logic**: Pass the custom ICP to Gemini during enrichment.
4.  **Polish Dashboard**: reflect the new data.
