# LeadProfiler.ai - Complete Project Guide

## 1. Project Overview
**LeadProfiler.ai** is an AI-powered sales intelligence platform. It replaces manual lead research with automated AI analysis.
Instead of sales reps guessing which leads are good, this system:
1.  **Ingests** your historical customer data (CRM).
2.  **Analyzes** it using Google Gemini AI to find "Buying Patterns".
3.  **Scores** new leads based on how well they match your best customers.

---

## 2. Core Workflows

### A. CRM Intelligence (The "Brain")
*Location: `/crm-intelligence`*
This is where the system "learns" from your past success.

1.  **Ingestion**:
    *   You upload a CSV file (e.g., `sample_crm_data.csv`).
    *   **Columns Required**: `Company`, `Industry`, `Region`, `Spend`, `Products` (Flexible headers).
    *   **Process**: Node.js parses the CSV -> Saves to Supabase (`crm_customers` table).
    *   *Note*: The system clears old data before uploading new data to ensure a fresh analysis.

2.  **AI Analysis**:
    *   You click "Run AI Analysis".
    *   **Process**:
        1.  The system fetches your Top 50 customers by Spend.
        2.  It sends a summarized prompt to **Google Gemini** (e.g., "Analyze these 50 companies...").
        3.  **Models Used**: Utilizing `gemini-flash-latest` (fast, reliable) with automatic failover to `gemini-2.0-flash-lite` or others if rate limits occur.
    *   **Output**: A structured report containing:
        *   **ICP Summary**: Define who your perfect customer is.
        *   **Buying Patterns**: Detects trends (e.g., "Medical Labs buying Safety Gear").
        *   **Strategy**: Actionable advice.

### B. ICP Builder (The "Strategy")
*Location: `/icp`*
Allows you to manually define or refine your Ideal Customer Profile.
*   **Input**: You describe the target (e.g., "Hospitals in North America").
*   **AI Assist**: Gemini generates an "Executive Summary" to formalize this strategy.

### C. Prospect Discovery (The "Action")
*Location: `/prospects`*
Finds new leads that match the patterns found in step A.
*   The system uses **Vector Embeddings** (math representations of company descriptions) to find "Look-alikes" in your database.

---

## 3. Technical Architecture

### A. Frontend (The UI)
*   **Framework**: Next.js 16 (App Router).
*   **Styling**: Tailwind CSS + "Glassmorphism" Design (Translucent cards, gradients).
*   **Components**: Reusable UI parts in `src/components/ui` (Buttons, Cards, Tables).

### B. Backend (The Logic)
*   **API Routes**: Located in `src/app/api/`.
    *   `api/ingest-crm`: Handles file uploads and parsing.
    *   `api/analyze-crm`: Connects to Gemini to analyze data.
    *   `api/generate-icp`: Generates strategy summaries.
*   **AI Integration**: Uses `@google/generative-ai` SDK.
    *   *Key Feature*: **Robust Retry Logic**. The system automatically switches AI models if one is busy (Rate Limited 429).

### C. Database (The Memory)
*   **Provider**: Supabase (PostgreSQL).
*   **Key Tables**:
    *   `crm_customers`: Stores your uploaded CSV data.
    *   `crm_patterns`: Stores the insights found by AI.
    *   `icp_definitions`: Stores your strategy settings.

---

## 4. Important "Things to Know" & Troubleshooting

### API Rate Limits (Error 429)
*   **What it is**: Google's free AI tier has limits on how many requests you can make per minute.
*   **Symptom**: "All AI models failed" or "Quota exceeded".
*   **Solution**: The system now handles this automatically! It waits 5 seconds and tries a different model (`gemini-flash-latest` vs `gemini-2.0`). You just need to wait a little longer for the result.

### CSV Data Format
*   **Requirement**: The system is smart, but it needs headers.
*   **Best Practice**: Ensure your CSV has columns roughly named `Company`, `Industry`, `Spend`, `Product`.
*   **Debug**: If upload fails, check `clean_sample_data.csv` for the correct format example.

### RLS (Row Level Security)
*   **Note**: We disabled RLS on key tables (`prospects`, `crm_customers`) to make development easier. If you go to production, you would re-enable this.

---

## 5. How to Run It

1.  **Start Server**:
    ```bash
    npm run dev
    ```
2.  **Access Web App**: Open `http://localhost:3000`.
3.  **Check Logs**: If something breaks, check the terminal where `npm run dev` is running.

---
*Created for user explanation on 2026-02-05.*
