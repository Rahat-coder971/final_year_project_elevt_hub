require('dotenv').config();

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY;
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    if (response.ok) {
      console.log("Available models:");
      if (data.models) {
        data.models.forEach(m => console.log(`- ${m.name}`));
      } else {
        console.log("No models returned in response.");
      }
    } else {
      console.error(`❌ Failed to list models (${response.status}):`, data.error ? data.error.message : data);
    }
  } catch (e) {
    console.error(`❌ Fetch error:`, e.message);
  }
}

listModels();
