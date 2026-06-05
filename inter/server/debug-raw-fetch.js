require('dotenv').config();

async function testRawFetch() {
  const apiKey = process.env.GEMINI_API_KEY;
  const baseUrl = "https://generativelanguage.googleapis.com";
  
  const tests = [
    { version: "v1beta", model: "gemini-1.5-flash" },
    { version: "v1", model: "gemini-1.5-flash" },
    { version: "v1beta", model: "gemini-pro" },
    { version: "v1", model: "gemini-pro" }
  ];

  for (const t of tests) {
    const url = `${baseUrl}/${t.version}/models/${t.model}:generateContent?key=${apiKey}`;
    try {
      console.log(`Testing ${t.version} with ${t.model}...`);
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: "test" }] }] })
      });
      const data = await response.json();
      if (response.ok) {
        console.log(`✅ ${t.version}/${t.model} works!`);
      } else {
        console.error(`❌ ${t.version}/${t.model} failed (${response.status}):`, data.error ? data.error.message : data);
      }
    } catch (e) {
      console.error(`❌ ${t.version}/${t.model} fetch error:`, e.message);
    }
  }
}

testRawFetch();
