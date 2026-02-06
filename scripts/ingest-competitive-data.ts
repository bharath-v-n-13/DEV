
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import * as dotenv from 'dotenv'

// Load env vars from .env.local
const envPath = path.resolve(process.cwd(), '.env.local')
dotenv.config({ path: envPath })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing Supabase credentials in .env.local")
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function ingestCompetitiveData() {
    console.log("Starting Competitive Data Ingestion...")
    const filePath = path.resolve(process.cwd(), 'thermo_competitive_analysis.json')

    if (!fs.existsSync(filePath)) {
        console.error("Data file not found:", filePath)
        process.exit(1)
    }

    const rawData = fs.readFileSync(filePath, 'utf-8')
    let jsonData
    try {
        jsonData = JSON.parse(rawData)
    } catch (e) {
        console.error("Failed to parse JSON:", e)
        process.exit(1)
    }

    const records = jsonData.records || []
    console.log(`Found ${records.length} main records.`)

    for (const record of records) {
        const thermoProduct = record.thermo_product
        const analysisList = record.competitive_analysis || []

        for (const item of analysisList) {
            const competitorCompany = item.competitor_company
            const competitorProduct = item.competitor_product

            console.log(`Processing: ${thermoProduct} vs ${competitorCompany} (${competitorProduct})`)

            const { error } = await supabase
                .from('competitive_battlecards')
                .insert({
                    thermo_product: thermoProduct,
                    competitor_company: competitorCompany,
                    competitor_product: competitorProduct,
                    comparative_position: item.comparative_position,
                    net_assessment_summary: item.net_assessment_summary,
                    customer_decision_driver: item.customer_decision_driver,
                    details: {
                        competitor_strengths: item.competitor_strengths,
                        competitor_cons: item.competitor_cons,
                        thermo_strengths: item.thermo_strengths,
                        thermo_cons: item.thermo_cons
                    }
                })

            if (error) {
                console.error("Error inserting:", error)
            }
        }
    }

    console.log("Ingestion Complete!")
}

ingestCompetitiveData()
