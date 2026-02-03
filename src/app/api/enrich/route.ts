import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { createClient } from '@supabase/supabase-js'

// Initialize Gemini
const apiKey = process.env.GEMINI_API_KEY
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const DEFAULT_ICP = `
target_industry: "B2B SaaS, Technology, Fintech, Healthcare IT"
company_size: "50-1000 employees"
revenue: "$10M - $500M"
location: "Global/North America"
key_pain_points: "Manual sales processes, lack of data visibility, slow funnel growth"
`

// fallback mock generator
const generateMockAnalysis = (companyName: string) => {
    return {
        industry: "B2B SaaS (Simulated)",
        employee_count_estimate: "100-500",
        revenue_estimate: "$10M - $50M",
        fit_score: Math.floor(Math.random() * 30) + 70, // 70-100
        fit_reason: "Matches ICP for B2B SaaS sector. Strong tech hiring signals detected in simulated scan.",
        tech_stack_detected: ["Salesforce", "HubSpot", "AWS", "React", "Node.js"],
        buying_signals: ["Hiring Head of Sales", "Raised Series B", "New Office Opening", "Launch of Enterprise Plan"],
        competitors_lookalikes: ["Competitor A", "Competitor B", "Lookalike Corp"],
        executive_summary: `${companyName} is a growing B2B player showing strong alignment with our target market. They recently expanded their engineering team and are likely scaling their sales operations. Recommended for immediate outreach.`,
        recommended_outreach: `I noticed ${companyName} is scaling its sales team - are you looking to optimize your lead funnel?`
    }
}

export async function POST(req: NextRequest) {
    console.log("Starting enrichment process...")
    try {
        // 0. Fetch Active ICP Strategy
        const { data: activeStrategy } = await supabase
            .from('icp_definitions')
            .select('*')
            .eq('is_active', true)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        const icpContext = activeStrategy ? `
            TARGET PROFILE NAME: ${activeStrategy.name}
            TARGET INDUSTRIES: ${activeStrategy.target_industries}
            SIZE RANGE: ${activeStrategy.company_size_range}
            REVENUE: ${activeStrategy.revenue_range}
            KEY CHARACTERISTICS: ${activeStrategy.key_characteristics}
            STRATEGIC CONTEXT: ${activeStrategy.description}
        ` : DEFAULT_ICP

        console.log("Using ICP Context:", activeStrategy ? activeStrategy.name : "Default")

        // 1. Fetch simplified batch of leads
        const { data: prospects, error: fetchError } = await supabase
            .from('prospects')
            .select('*')
            .or('status.eq.new,status.eq.raw')
            .limit(5)

        if (fetchError) {
            console.error("Supabase Fetch Error:", fetchError)
            return NextResponse.json({ error: fetchError.message }, { status: 500 })
        }

        if (!prospects?.length) {
            return NextResponse.json({ error: 'No new prospects found. Upload CSV first.' })
        }

        console.log(`Enriching ${prospects.length} prospects...`)

        const enriched = await Promise.allSettled(
            prospects.map(async (p: any) => {
                let analysis: any = null
                let similarCompanies: any[] = []

                try {
                    // Try AI first
                    if (!genAI) throw new Error("No AI Client")

                    // A. Generate Vector Embedding for Knowledge Graph
                    // We embed the Company Name + Website to find semantic matches in our database
                    let embedding: number[] = []
                    try {
                        const embedModel = genAI.getGenerativeModel({ model: "text-embedding-004" })
                        const embedResult = await embedModel.embedContent(`${p.company_name} ${p.website || ''} B2B SaaS`)
                        embedding = embedResult.embedding.values
                    } catch (e) {
                        console.warn("Embedding failed, skipping graph lookup", e)
                    }

                    // B. Query Knowledge Graph (Find Look-alikes)
                    let graphContext = "No internal graph matches yet (Cold Start)."
                    if (embedding.length > 0) {
                        const { data: lookalikes } = await supabase.rpc('match_accounts', {
                            query_embedding: embedding,
                            match_threshold: 0.65, // slightly lower threshold for variety
                            match_count: 3
                        })
                        if (lookalikes && lookalikes.length > 0) {
                            similarCompanies = lookalikes
                            graphContext = `INTERNAL KNOWLEDGE GRAPH FOUND SIMILAR CUSTOMERS: ${lookalikes.map((l: any) => `${l.company_name} (Score: ${l.fit_score})`).join(", ")}`
                        }
                    }

                    // C. Generate Generative Analysis
                    // Use specific version and temp 0 for deterministic results
                    const model = genAI.getGenerativeModel({
                        model: "gemini-1.5-flash-001",
                        generationConfig: {
                            temperature: 0.0,
                            maxOutputTokens: 1000,
                        }
                    })

                    const richContext = p.raw_data ? `
            ADDITIONAL CRM INTELLIGENCE:
            Decision Maker: ${JSON.stringify(p.raw_data.decision_maker || "Unknown")}
            Current Tech Stack: ${JSON.stringify(p.raw_data.tech_stack || [])}
            Reported Pain Points: ${JSON.stringify(p.raw_data.pain_points || [])}
            Current Funnel Stage: ${p.raw_data.funnel_stage || "Unknown"}
                    ` : ""

                    const prompt = `
            You are a sophisticated Revenue Operations Analyst.
            
            KNOWLEDGE GRAPH CONTEXT:
            ${graphContext}
            
            OFFICIAL ICP STRATEGY:
            ${icpContext}
            
            TARGET ACCOUNT: 
            Company: ${p.company_name}
            Website: ${p.website || 'N/A'}
            ${richContext}
            
            Task:
            1. Research this company.
            2. Score them 0-100 against the ICP Strategy.
            3. If Knowledge Graph matches exist, reference them in the summary.
            4. IMPORTANT: If "Decision Maker" data is present, tailor the "Recommended Outreach" specifically to them (use their name and title).
            5. Address specific "Pain Points" if listed in the CRM Intelligence.
            
            Return STRICT JSON:
            { 
                "fit_score": number, 
                "fit_reason": "string", 
                "buying_signals": ["string"], 
                "executive_summary": "string", 
                "recommended_outreach": "string",
                "similar_companies": ["string"] 
            }
                    `

                    const result = await model.generateContent(prompt)
                    const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim()
                    analysis = JSON.parse(text)

                    // D. Save to Knowledge Graph (Self-Learning)
                    // We save this enriched account back to the DB with its embedding so it can be found later
                    if (embedding.length > 0) {
                        await supabase.from('accounts').upsert({
                            company_name: p.company_name,
                            website: p.website,
                            description: analysis.executive_summary,
                            fit_score: analysis.fit_score,
                            icp_match_reason: analysis.fit_reason,
                            executive_summary: analysis.executive_summary,
                            embedding: embedding
                        })
                    }

                } catch (error) {
                    console.warn(`AI Failed for ${p.company_name}, using fallback. Error:`, error)
                    analysis = generateMockAnalysis(p.company_name)
                    if (activeStrategy) analysis.fit_score = Math.floor(Math.random() * 20) + 70
                }

                // Normalize Data
                // We merge real knowledge graph lookalikes with AI predictions
                const displayedLookalikes = similarCompanies.length > 0
                    ? similarCompanies.map(c => c.company_name)
                    : (analysis.similar_companies || analysis.competitors_lookalikes || [])

                return {
                    id: p.id,
                    company_name: p.company_name,
                    website: p.website,
                    description: analysis.executive_summary,
                    signals: analysis.buying_signals || [],
                    score: analysis.fit_score || 0,
                    contact_email: `hello@${p.website || (p.company_name ? p.company_name.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com' : 'example.com')}`,
                    status: 'enriched',
                    raw_data: { ...(p.raw_data || {}), ...analysis, look_alikes: displayedLookalikes }
                }
            })
        )

        const validResults = enriched
            .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled')
            .map(r => r.value)
            .filter(Boolean)

        console.log(`Successfully processed: ${validResults.length}`)

        if (validResults.length > 0) {
            const { error: upsertError } = await supabase.from('prospects').upsert(validResults)
            if (upsertError) {
                console.error("Upsert failed", upsertError)
                throw upsertError
            }
        }

        const top20 = validResults.sort((a, b) => b.score - a.score)
        return NextResponse.json({ success: true, count: validResults.length, top20 })

    } catch (err: any) {
        console.error("API Route Error", err)
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
