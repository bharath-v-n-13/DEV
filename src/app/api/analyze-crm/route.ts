
import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@supabase/supabase-js'

const apiKey = process.env.GEMINI_API_KEY
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)


export async function POST(req: NextRequest) {
    if (!genAI) {
        return NextResponse.json({ error: "Missing Gemini API Key" }, { status: 500 })
    }

    try {
        // 1. Fetch Top 20 Customers
        const { data: customers, error } = await supabase
            .from('crm_customers')
            .select('*')
            .order('total_spend', { ascending: false })
            .limit(20)

        if (error) throw error
        if (!customers || customers.length === 0) {
            return NextResponse.json({ message: "No CRM data found to analyze." })
        }

        // 2. Global Analysis (The "Brain")
        // Prepare context for Gemini
        const customerSummary = customers.map((c, i) =>
            `${i + 1}. ${c.company_name} (${c.industry}, ${c.region}): Spent $${c.total_spend}. Products: ${c.ai_buying_pattern || 'Varied'}` // Use existing pattern if available as hint, or just generic
        ).join('\n')

        // Fetch products for context if possible? 
        // For efficiency, we will assume products are linked or we can fetch them. 
        // Actually, let's do a JOIN if possible, or just rely on 'total_spend' and 'industry' for the high level.
        // Wait, the Ingest saved 'products' to 'crm_purchases', but not on the customer row itself directly? 
        // Ah, the ingest script had a loop to insert into crm_purchases. 
        // Let's simplified assumption: We'll do a batch analysis of the customers for the "Cards".

        const prompt = `
        You are a Sales Intelligence Expert for Thermo Fisher.
        
        PART 1: GLOBAL ANALYSIS
        Analyze this list of top customers to identify the Ideal Customer Profile (ICP).
        Output a JSON object with: 
        - icp_summary
        - dominant_industries
        - buying_patterns (list of {name, description, confidence})
        - recommended_strategy

        PART 2: INDIVIDUAL MICRO-ANALYSIS
        For the first 10 customers in the list below, provide a specific "Micro-Strategy".
        Return a list "customer_insights" where each item has:
        - index: (1-10)
        - buying_pattern_summary: (e.g. "Frequent purchaser of reagents")
        - specific_strategy: (e.g. "Upsell to bulk annual contract")

        Customer Data:
        ${customerSummary}
        
        output JSON only.
        `

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); // Use efficient model
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();

        let cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim()
        const firstOpen = cleanJson.indexOf('{')
        const lastClose = cleanJson.lastIndexOf('}')
        if (firstOpen !== -1 && lastClose !== -1) {
            cleanJson = cleanJson.substring(firstOpen, lastClose + 1)
        }

        const analysis = JSON.parse(cleanJson)

        // 3. Save Global Analysis to crm_patterns
        if (analysis.buying_patterns) {
            for (const p of analysis.buying_patterns) {
                await supabase.from('crm_patterns').insert({
                    pattern_name: p.name,
                    description: p.description,
                    affected_industries: analysis.dominant_industries,
                    confidence_score: p.confidence
                })
            }
        }

        // 4. Update Individual Customers with AI Insights
        if (analysis.customer_insights) {
            for (const insight of analysis.customer_insights) {
                const customerIndex = insight.index - 1; // 0-based
                if (customers[customerIndex]) {
                    const cust = customers[customerIndex];
                    await supabase
                        .from('crm_customers')
                        .update({
                            ai_buying_pattern: insight.buying_pattern_summary,
                            ai_strategy_advice: insight.specific_strategy
                        })
                        .eq('id', cust.id)

                    // Update local object for response
                    cust.ai_buying_pattern = insight.buying_pattern_summary
                    cust.ai_strategy_advice = insight.specific_strategy
                }
            }
        }

        return NextResponse.json({ success: true, analysis, top_customers: customers })

    } catch (e: any) {
        console.error("Analysis API Error:", e)
        return NextResponse.json({ error: e.message }, { status: 500 })
    }
}
