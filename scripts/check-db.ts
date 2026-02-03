
import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import * as fs from 'fs'
import * as path from 'path'

// Load env from .env.local
const envPath = path.resolve(process.cwd(), '.env.local')
const envConfig = dotenv.parse(fs.readFileSync(envPath))

const supabaseUrl = envConfig.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = envConfig.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase credentials in .env.local')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function check() {
    console.log('Checking Supabase connection...')

    // 1. Check connection/Prospects table
    const { data, error } = await supabase.from('prospects').select('count', { count: 'exact', head: true })

    if (error) {
        console.error('❌ Error connecting to "prospects" table:', error.message)
        console.error('   Hint: Did you run the "supabase_prospects.sql" script?')
    } else {
        console.log('✅ Connected to "prospects" table. Row count:', data)
    }

    // 2. Check for enrichment columns
    // We'll try to insert a dummy row with enrichment columns to see if it allows it, then delete it.
    // Or better, just check if we can select those columns.
    const { error: colError } = await supabase.from('prospects').select('description, signals, score').limit(1)

    if (colError) {
        console.error('❌ Error selecting enrichment columns:', colError.message)
        console.error('   Hint: Did you run the "supabase_enrichment_columns.sql" script?')
    } else {
        console.log('✅ Enrichment columns detected.')
    }
}

check()
