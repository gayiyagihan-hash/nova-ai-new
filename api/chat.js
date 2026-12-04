module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ reply: "Method not allowed" });
  const userMessage = req.body.message;
  const API_KEY = process.env.GEMINI_API_KEY;
  if (!API_KEY) return res.json({ reply: "API Key is missing in Vercel." });

  // Model 1 Busy නම්, Model 2, Model 3 try කරනවා
  const models = ["gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.5-flash-lite"];

  for (let model of models) {
    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + API_KEY,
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

      // මේ Model එක වැඩ කරානම්, උත්තරේ දෙනවා
      if (data.candidates && data.candidates[0]) {
        return res.json({ reply: data.candidates[0].content.parts[0].text });
      }

      // High demand / Not available නම්, ඊලඟ Model එක try කරනවා
      if (data.error) {
        console.log(model + " failed: " + data.error.message);
        continue;
      }
    } catch (e) {
      console.log(model + " error: " + e.message);
      continue;
    }
  }

  // Model 3ම fail නම්
  return res.json({ reply: "Gemini is busy right now. Please try again in 1 minute." });
};
