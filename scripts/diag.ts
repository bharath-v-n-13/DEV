
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Load env
const envPath = path.resolve(process.cwd(), '.env.local')
const envContent = fs.readFileSync(envPath, 'utf-8')
const env: Record<string, string> = {}
envContent.split('\n').forEach(line => {
    const [key, val] = line.split('=')
    if (key && val) env[key.trim()] = val.trim()
})

const supabaseUrl = env['NEXT_PUBLIC_SUPABASE_URL']
const supabaseKey = env['NEXT_PUBLIC_SUPABASE_ANON_KEY']

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing env vars')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function check() {
    console.log('Checking database connection...')

    // Check if raw_data column exists by selecting it from a random row
    const { data, error } = await supabase
        .from('prospects')
        .select('raw_data')
        .limit(1)

    if (error) {
        console.error('Error selecting raw_data:', error.message)
    } else {
        console.log('raw_data column appears to exist (select success).')
    }

    // Check counts
    const { count: newCount } = await supabase.from('prospects').select('*', { count: 'exact', head: true }).eq('status', 'new')
    const { count: enrichedCount } = await supabase.from('prospects').select('*', { count: 'exact', head: true }).eq('status', 'enriched')

    console.log(`Status Counts: New=${newCount}, Enriched=${enrichedCount}`)
}

check()
