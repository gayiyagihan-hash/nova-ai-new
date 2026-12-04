module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ reply: "Method not allowed" });
  const userMessage = req.body.message;
  const keys = [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2, process.env.GEMINI_API_KEY_3].filter(Boolean);
  if (keys.length === 0) return res.json({ reply: "API Key is missing in Vercel." });
  const models = ["gemini-2.5-flash-lite", "gemini-2.5-flash", "gemini-3.8-flash"];
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  for (let attempt = 0; attempt < 3; attempt++) {
    for (let model of models) {
      for (let key of keys) {
        try {
          const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + key,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: userMessage }] }],
                systemInstruction: { parts: [{ text: "You are Nova AI. Reply in SAME language as user. For Physics/Maths use LaTeX \\( ... \\) and MARKDOWN TABLES. Keep answer short and clear like ChatGPT. Use headings, tables, bullets." }] }
              })
            }
          );
          const data = await response.json();
          if (data.candidates && data.candidates[0]) {
            return res.json({ reply: data.candidates[0].content.parts[0].text });
          }
        } catch (e) { continue; }
      }
    }
    await sleep(2000);
  }
  return res.json({ reply: "Gemini is busy right now. Please try again in 30 seconds." });
};
