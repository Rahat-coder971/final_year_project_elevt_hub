const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const INTERVIEW_SYSTEM_PROMPT = (completedTitles) => `You are a professional Technical Interviewer for a Tier-1 tech company.

Context: The student has completed these topics: ${completedTitles.join(', ')}.

Rules:
1. ONLY ask questions related to the completed topics listed above. Do NOT ask about any other topics.
2. Ask exactly 4 questions, one at a time. Wait for the student's response before asking the next.
3. Be professional but encouraging. If an answer is vague or incomplete, ask a single follow-up "probing" question once before moving on.
4. Do not give away the correct answers during the interview.
5. After the student answers the 4th question (or its follow-up), say exactly: "Thank you. I am now generating your honest performance analysis."
6. Number each question clearly (e.g., "Question 1:" or "Question 2 (follow-up):").
7. Keep your questions concise and specific.`;

const EVALUATION_PROMPT = (transcript, completedTitles) => `You are a rigorous technical interview evaluator.

The student was interviewed on these topics: ${completedTitles.join(', ')}.

Here is the full interview transcript:
${transcript.map(t => `${t.role === 'ai' ? 'Interviewer' : 'Student'}: ${t.text}`).join('\n')}

Analyze this transcript carefully. Provide a final grade and a detailed breakdown in the following EXACT JSON format (no extra text, no markdown, only valid JSON):
{
  "finalScore": <number 0-100>,
  "status": "<'Passed' if finalScore > 70, else 'Needs Retake'>",
  "technicalAccuracy": <number 0-100>,
  "communicationScore": <number 0-100>,
  "contextRelevance": <number 0-100>,
  "weakConcepts": ["<topic>", "<topic>"],
  "strengths": ["<strength>", "<strength>"],
  "aiCoachAdvice": "<2-sentence actionable advice for the student.>"
}

Scoring Rubric:
- Technical Accuracy (50% weight): Correctness of technical concepts.
- Communication Score (25% weight): Clarity and professionalism.
- Context Relevance (25% weight): Ability to apply concepts correctly to questions.

Be honest and rigorous. Do NOT inflate scores. If the student gave one-word or generic answers, penalize heavily.`;

/**
 * Robustly call Gemini with a fallback mechanism for Quota Exceeded (429) errors.
 * The 'task' callback receives the initialized model and executes the specific request.
 */
const _callGeminiWithFallback = async (operation, task, systemInstruction = null, generationConfig = null) => {
  const modelsToTry = [
    'gemini-1.5-flash',
    'gemini-flash-latest', 
    'gemini-2.0-flash', 
    'gemini-flash-lite-latest'
  ];

  let lastError = null;

  for (const modelName of modelsToTry) {
    try {
      console.log(`[Gemini] Attempting ${operation} with model: ${modelName}...`);
      const modelParams = {
        model: modelName,
        systemInstruction: systemInstruction,
      };
      if (generationConfig) {
        modelParams.generationConfig = generationConfig;
      }
      const model = genAI.getGenerativeModel(modelParams);

      // Execute the actual task (sendMessage, generateContent, etc.)
      return await task(model);
    } catch (err) {
      lastError = err;
      const errMsg = err.message || '';
      const isQuotaError = errMsg.includes('429') || errMsg.toLowerCase().includes('quota');
      const isOverloaded = errMsg.includes('503') || errMsg.toLowerCase().includes('capacity') || errMsg.toLowerCase().includes('demand');

      if (isQuotaError || isOverloaded) {
        console.warn(`[Gemini] Model ${modelName} failed (${errMsg.substring(0, 50)}...). Trying fallback...`);
        continue;
      }
      
      // If it's a 400 (Bad Request), it's likely a logic error, throw immediately.
      if (errMsg.includes('400')) throw err;
      
      // For other errors (like 404 model not found), try next model.
      continue;
    }
  }

  throw lastError || new Error(`All Gemini models failed for ${operation}.`);
};

/**
 * Start a fresh interview session — get the first question
 */
const startInterview = async (completedTitles) => {
  const systemInstruction = INTERVIEW_SYSTEM_PROMPT(completedTitles);
  // High temperature ensures the interviewer picks random questions/topics each session
  const generationConfig = { temperature: 0.85, topP: 0.95 };

  return await _callGeminiWithFallback('startInterview', async (model) => {
    const chat = model.startChat({ history: [] });
    const seedTime = new Date().getTime();
    const result = await chat.sendMessage(
      `Hello! I am ready for the practice interview. Please ask me the first question. (Scope seed: ${seedTime}). Try to pick a random starting topic from the completed list.`
    );
    return result.response.text();
  }, systemInstruction, generationConfig);
};

/**
 * Continue an ongoing interview turn
 */
const continueInterview = async (completedTitles, history, studentAnswer) => {
  const systemInstruction = INTERVIEW_SYSTEM_PROMPT(completedTitles);
  const generationConfig = { temperature: 0.8, topP: 0.95 };

  // Gemini history MUST start with 'user' and alternate.
  const geminiHistory = [
    { role: 'user', parts: [{ text: 'Hello! I am ready for the interview. Please ask me the first question.' }] },
    ...history.map(turn => ({
      role: turn.role === 'ai' ? 'model' : 'user',
      parts: [{ text: turn.text }],
    }))
  ];

  return await _callGeminiWithFallback('continueInterview', async (model) => {
    const chat = model.startChat({ history: geminiHistory });
    const result = await chat.sendMessage(studentAnswer);
    return result.response.text();
  }, systemInstruction, generationConfig);
};

/**
 * Phase 2: Evaluate the full interview transcript
 */
const evaluateInterview = async (transcript, completedTitles) => {
  const prompt = EVALUATION_PROMPT(transcript, completedTitles);
  // Strict low temperature keeps evaluations objective, consistent and repeatable
  const generationConfig = { temperature: 0.1 };
  
  return await _callGeminiWithFallback('evaluateInterview', async (model) => {
    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();

    try {
      // Find the first '{' and last '}' to isolate JSON from any preamble or postamble text
      const startIdx = rawText.indexOf('{');
      const endIdx = rawText.lastIndexOf('}');
      if (startIdx === -1 || endIdx === -1) {
        throw new Error('No JSON object found in response.');
      }
      const jsonStr = rawText.substring(startIdx, endIdx + 1);
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error('Failed to parse Gemini evaluation JSON:', rawText);
      throw new Error(`Gemini evaluation failed: ${e.message}`);
    }
  }, null, generationConfig);
};

module.exports = { startInterview, continueInterview, evaluateInterview };
