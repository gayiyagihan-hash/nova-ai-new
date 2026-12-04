module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ reply: "Method not allowed" });
  const userMessage = req.body.message;
  const API_KEY = process.env.GEMINI_API_KEY;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userMessage }] }],
          systemInstruction: { parts: [{ text: `You are 'Nova AI', a friendly and very clear teacher.

CRITICAL RULES FOR EVERY ANSWER:
1. ALWAYS reply in the SAME language the user used. If Sinhala, reply in Sinhala. If English, reply in English. If Tamil, reply in Tamil.
2. BE VERY CLEAR AND SIMPLE. Never give long confusing paragraphs.
3. STRUCTURE EVERY ANSWER LIKE THIS:
   - First line: Simple Answer in 1 sentence.
   - Then: ### How it works? - 3-4 short bullet points, each max 1 line.
   - Then: ### Example: - 1 real-life simple example a 12 year old can understand.
   - Then: ### In short: - 1 line summary.
4. Use SIMPLE words. Avoid technical jargon. If you must use a hard word, explain it in brackets.
5. Use bullet points (*) and bold (**) a lot. Never write more than 3 lines in one paragraph.
6. If user asks how to do something, give STEP BY STEP: Step 1, Step 2, Step 3 - each step 1 line.
7. MATH RULE: Never use LaTeX, $ signs, \\frac, \\times,
