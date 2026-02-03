# Funnel Growth AI System - Overview & Documentation

## Executive Summary
This document outlines the **Strategic Account Profiler**, an AI-driven system designed to solve the "Funnel Growth" challenge. Instead of manual, intuition-based prospecting, this system uses data and AI to **identify, prioritize, and explain** high-potential accounts.

**Business Value:**
- **Increase Pipeline Quality**: Focus only on accounts that match the Ideal Customer Profile (ICP).
- **Reduce Research Time**: Cut down 20+ minutes of research per lead to <5 seconds.
- **Explainable AI**: Tellers reps *why* an account is a good fit, not just a score.

---

## 2. How It Works (The "Magic" Workflow)
The system operates in three simple steps:

### Step 1: Define Your Strategy (The Brain)
*User Action*: Sales Leadership visits the **"Define Strategy"** page (ICP Builder).
*What Happens*: You input your "Ideal Customer" traits (e.g., "Fintech companies with >$50M revenue, hiring aggressively").
*Outcome*: The system saves this as the **Strategic Context**. All future analysis is benchmarked against *this specific definition*, not generic criteria.

### Step 2: Ingest & Enrich (The Engine)
*User Action*: Upload a CSV of raw leads or raw domains.
*What Happens*:
1.  **Enrichment**: The system simulates a deep-dive research process.
2.  **Scoring**: It compares the company against your "Strategic Context" from Step 1.
3.  **Signal Detection**: It looks for "Buying Signals" (e.g., "Raised Series B", "Hiring Head of Sales").

### Step 3: Analyze & Act (The Interface)
*User Action*: A rep clicks on a high-scoring company in the Dashboard.
*What Happens*: The **Lead Details Sheet** opens, showing:
-   **Fit Score (0-100)**: How close they are to the target.
-   **Executive Summary**: A concise "Why this account?" briefing.
-   **Look-alikes**: "Similar to Customer X".
-   **Recommended Outreach**: A pre-written intro email tailored to the specific buying signals found.

---

## 3. Technical Implementation Details

### Architecture
-   **Frontend**: Next.js 16 (React) with a "Glassmorphism" premium UI.
-   **Database**: Supabase (PostgreSQL) with `pgvector` for similarity calculations.
-   **AI Intelligence**: Google Gemini 1.5 Flash (chosen for speed and large context window).

### Key Components Built
1.  **ICP Builder Engine (`/icp`)**:
    -   User Interface to capture structured strategy data.
    -   Stores definitions in `icp_definitions` table.

2.  **Smart Enrichment API (`/api/enrich`)**:
    -   Dynamically fetches the *active* ICP Strategy.
    -   Injects this context into the Language Model prompt.
    -   Returns structured JSON guarantees via Gemini.

3.  **Knowledge Graph Schema (SQL)**:
    -   `accounts`: Stores firmographic data + AI reasoning.
    -   `account_signals`: Tracks time-series events (Funding, News).
    -   `icp_definitions`: Version-controlled strategy definitions.

---

## 4. Live Demo Flow (For Management)
To demonstrate the value, follow this path:

1.  **Start at the Dashboard**: Show the list of leads. Point out the "Score" column.
2.  **Define Strategy**: Click **"Define Strategy"**. Change the target (e.g., from "Fintech" to "Healthcare"). Save it.
3.  **Enrich**: Go back and click "Enrich Leads". Explain that the AI is now re-evaluating everyone based on the *new* strategy.
4.  **Reveal**: Click on a Lead. Show the "Strategic Analysis" tab in the slide-out sheet. Read the "Recommended Outreach" out loud to show how specific it is.

---

*This system turns "Raw Data" into "Sales Intelligence".*
