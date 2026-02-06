
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(req: NextRequest) {
    try {
        // 1. Get high-value customers for "Target Vector"
        const { data: topCustomers, error: crmError } = await supabase
            .from('crm_customers')
            .select('embedding')
            .order('total_spend', { ascending: false })
            .limit(10)

        if (crmError) throw crmError
        if (!topCustomers || topCustomers.length === 0) {
            return NextResponse.json({ message: "No CRM data to build profile." })
        }

        // 2. Build Centroid
        const dim = 768
        let centroid = new Array(dim).fill(0)
        let count = 0
        for (const c of topCustomers) {
            if (!c.embedding) continue
            const vec: number[] = typeof c.embedding === 'string' ? JSON.parse(c.embedding) : c.embedding
            if (vec.length !== dim) continue
            for (let i = 0; i < dim; i++) centroid[i] += vec[i]
            count++
        }
        if (count === 0) return NextResponse.json({ message: "No valid embeddings found." })
        centroid = centroid.map(val => val / count)

        // 3. Search Prospects using RPC
        const { data: prospects, error: searchError } = await supabase
            .rpc('match_prospects', {
                query_embedding: centroid,
                match_threshold: 0.5,
                match_count: 20
            })

        if (searchError) {
            console.warn("RPC match_prospects failed:", searchError)
            return NextResponse.json({ error: "Search failed. Ensure 'match_prospects' RPC exists." })
        }

        // 4. Enrich with Competitive Intel
        // We'll fetch all battlecards to do quick in-memory matching (small dataset)
        const { data: battlecards } = await supabase.from('competitive_battlecards').select('*')

        const enrichedProspects = prospects.map((p: any) => {
            // SIMULATION: If competitor_stack is empty, assign a random one for Demo
            let stack = p.competitor_stack || []
            if (stack.length === 0) {
                const randomCompetitor = Math.random() > 0.5 ? "Bio-Rad CFX" : "Bruker timsTOF"
                stack = [randomCompetitor]
            }

            // Find matching battlecard
            let strategy = "Standard outreach."
            let intel = null

            if (battlecards) {
                for (const card of battlecards) {
                    // Check if prospect uses this competitor product
                    if (stack.some((s: string) => s.includes(card.competitor_company) || s.includes(card.competitor_product) || card.competitor_product.includes(s))) {
                        strategy = `Win against ${card.competitor_product}: ${card.customer_decision_driver}`
                        intel = {
                            competitor: card.competitor_product,
                            thermo_advantage: card.comparative_position,
                            summary: card.net_assessment_summary
                        }
                        break;
                    }
                }
            }

            return {
                ...p,
                competitor_stack: stack,
                win_strategy: strategy,
                competitive_intel: intel
            }
        })

        return NextResponse.json({
            success: true,
            prospects: enrichedProspects
        })

    } catch (e: any) {
        console.error("Prospect Search Error:", e)
        return NextResponse.json({ error: e.message }, { status: 500 })
    }
}
