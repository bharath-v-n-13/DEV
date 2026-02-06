
import fs from 'fs'
import path from 'path'

const envPath = path.resolve(process.cwd(), '.env.local')
const envContent = fs.readFileSync(envPath, 'utf-8')
const apiKey = envContent.split('\n').find(l => l.startsWith('GEMINI_API_KEY'))?.split('=')[1]?.trim()

async function check() {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    try {
        const res = await fetch(url)
        const data = await res.json()
        if (data.models) {
            console.log("Embedding models:")
            data.models.filter((m: any) => m.name.includes('embedding')).forEach((m: any) => console.log(`- ${m.name}`))
        }
    } catch (e: any) { console.error(e) }
}
check()
