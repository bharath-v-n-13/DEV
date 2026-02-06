
import fs from 'fs'
import path from 'path'

const envPath = path.resolve(process.cwd(), '.env.local')
const envContent = fs.readFileSync(envPath, 'utf-8')
const apiKey = envContent.split('\n').find(l => l.startsWith('GEMINI_API_KEY'))?.split('=')[1]?.trim()

async function check() {
    console.log("Checking API Key availability...")
    if (!apiKey) {
        console.error("No API Key found")
        return
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    try {
        const res = await fetch(url)
        console.log(`Status: ${res.status} ${res.statusText}`)
        const data = await res.json()

        if (data.models) {
            console.log("Available Models:")
            data.models.forEach((m: any) => console.log(`- ${m.name}`))
        } else {
            console.error("Error Response:", JSON.stringify(data, null, 2))
        }
    } catch (e: any) {
        console.error("Fetch error:", e.message)
    }
}

check()
