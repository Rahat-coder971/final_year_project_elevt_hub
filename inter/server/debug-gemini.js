require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  const modelsToTest = [
    "gemini-3-flash-preview",
    "gemini-flash-latest",
    "gemini-2.0-flash",
    "gemini-flash-lite-latest"
  ];

  for (const modelName of modelsToTest) {
    try {
      console.log(`Testing model: ${modelName}...`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("test");
      console.log(`✅ ${modelName} works!`);
    } catch (e) {
      console.error(`❌ ${modelName} failed: ${e.message}`);
    }
  }
}

listModels();
