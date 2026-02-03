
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

async function checkAI() {
    const apiKey = env['GEMINI_API_KEY']
    if (!apiKey) {
        console.error("No GEMINI_API_KEY found")
        return
    }

    console.log("Testing Gemini API with key ending in...", apiKey.slice(-4))

    try {
        const genAI = new GoogleGenerativeAI(apiKey)
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

        const result = await model.generateContent("Hello, say 'AI is working' if you can hear me.")
        const response = await result.response
        console.log("Model response:", response.text())
        console.log("SUCCESS: AI is reachable.")
    } catch (e: any) {
        console.error("FAILED: AI Error:", e.message)
        console.log("Trying 'gemini-pro' instead...")
        try {
            const genAI = new GoogleGenerativeAI(apiKey)
            const model = genAI.getGenerativeModel({ model: "gemini-pro" })
            const result = await model.generateContent("Hello")
            console.log("SUCCESS with gemini-pro:", result.response.text())
        } catch (e2: any) {
            console.error("FAILED with gemini-pro too:", e2.message)
        }
    }
}

checkAI()
