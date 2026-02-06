
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testInsert() {
    console.log('Testing connection to:', supabaseUrl)

    const { data, error } = await supabase.from('icp_definitions').insert({
        name: 'Test ICP ' + Date.now(),
        description: 'Test Description',
        target_industries: ['Tech', 'Test'],
        is_active: true
    }).select().single()

    if (error) {
        console.error('Insert Failed:', error)
    } else {
        console.log('Insert Success:', data)
    }
}

testInsert()
