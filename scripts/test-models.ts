
import { GoogleGenerativeAI } from '@google/generative-ai'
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

async function listModels() {
    const apiKey = env['GEMINI_API_KEY']
    try {
        // Models from src/app/api/analyze-crm/route.ts
        const candidates = ["gemini-2.0-flash", "gemini-2.0-flash-lite-001", "gemini-1.5-flash", "gemini-pro"]

        console.log("Testing models from application route...")
        const genAI = new GoogleGenerativeAI(apiKey)

        for (const m of candidates) {
            try {
                process.stdout.write(`Testing ${m}... `)
                const model = genAI.getGenerativeModel({ model: m })
                const result = await model.generateContent("Hi")
                await result.response
                console.log("OK")
            } catch (e: any) {
                console.log(`FAIL: ${e.message}`)
            }
        }
    } catch (e) { console.error(e) }
}

listModels()
