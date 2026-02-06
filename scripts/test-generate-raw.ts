
import fs from 'fs'
import path from 'path'

const envPath = path.resolve(process.cwd(), '.env.local')
const envContent = fs.readFileSync(envPath, 'utf-8')
const apiKey = envContent.split('\n').find(l => l.startsWith('GEMINI_API_KEY'))?.split('=')[1]?.trim()

async function testGen() {
    console.log("Testing generation with raw fetch...")
    const model = "gemini-2.0-flash"
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

    const body = {
        contents: [{
            parts: [{ text: "Hello" }]
        }]
    }

    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        })

        console.log(`Status: ${res.status}`)
        const data = await res.json()

        if (res.ok) {
            console.log("Success!")
            console.log(data.candidates?.[0]?.content?.parts?.[0]?.text)
        } else {
            console.error("Error:", JSON.stringify(data, null, 2))
        }

    } catch (e: any) {
        console.error("Fetch error:", e)
    }
}

testGen()
