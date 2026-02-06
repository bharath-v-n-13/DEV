
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: '.env.local' });

async function testKey() {
    const key = process.env.GEMINI_API_KEY;
    console.log("Testing API Key:", key ? key.substring(0, 5) + "..." : "Not Found");

    if (!key) {
        console.error("No API Key found in .env.local");
        return;
    }

    try {
        const genAI = new GoogleGenerativeAI(key);
        console.log("Testing embedding-001...");
        const embedModel = genAI.getGenerativeModel({ model: "embedding-001" });
        const result = await embedModel.embedContent("Test embedding");
        console.log("Embedding success! Vector length:", result.embedding.values.length);

        console.log("Testing text generation (gemini-1.5-flash)...");
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const res = await model.generateContent("Hi");
        console.log("GenAI success:", res.response.text().substring(0, 50));

    } catch (error) {
        console.error("Error testing API Key:", error.message);
    }
}

testKey();
