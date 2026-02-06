# Thermo Fisher AI Sales Intelligence - Guide

I have implemented the AI Sales Intelligence Platform.

## 1. Setup & Data
- **CRM Schema**: Applied via `supabase_crm_schema.sql`.
- **Sample Data**: Created `sample_crm_data.csv` in the root.
- **Prospects DB**: Ensure your `accounts` table is seeded (use `/api/seed` if needed).

## 2. New Features
### A. CRM Intelligence (`/crm-intelligence`)
1.  **Ingest**: Upload `sample_crm_data.csv`. This populates `crm_customers`.
2.  **Analyze**: Click "Run AI Analysis". Gemini analyzes the top customers and detects "Buying Patterns" and "ICP".
3.  **Insights**: View the generated "Strategic Insight Report".

### B. Prospect Discovery (`/prospects`)
1.  **Find Prospects**: Click "Find Look-alike Prospects".
2.  **Logic**: The system calculates the "Centroid" (Average Embedding) of your top 10 Spenders and searches the `accounts` database for matches.
3.  **Results**: View high-potential prospects that match your specific buying history.

## 3. Testing
- Go to `http://localhost:3000/crm-intelligence` to start.
