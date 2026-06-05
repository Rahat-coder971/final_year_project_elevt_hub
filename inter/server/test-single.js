require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testSingleModel() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const modelName = "gemini-1.5-flash-8b"; // Testing 8B model
  
  try {
    console.log(`Testing model: ${modelName}...`);
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent("Say hello!");
    console.log(`✅ ${modelName} result: ${result.response.text()}`);
  } catch (e) {
    console.error(`❌ ${modelName} failed: ${e.message}`);
  }
}

testSingleModel();
