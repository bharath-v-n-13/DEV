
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
        // We can't list models easily with this SDK version if not exposed, lets just try a few popular ones.
        const candidates = ["gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-pro", "gemini-1.0-pro", "gemini-2.0-flash"]

        console.log("Testing models...")
        const genAI = new GoogleGenerativeAI(apiKey)

        for (const m of candidates) {
            try {
                process.stdout.write(`Testing ${m}... `)
                const model = genAI.getGenerativeModel({ model: m })
                const result = await model.generateContent("Hi")
                const response = await result.response
                console.log("OK")
            } catch (e: any) {
                console.log("FAIL")
            }
        }
    } catch (e) { console.error(e) }
}

listModels()
