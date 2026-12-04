module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ reply: "Method not allowed" });
  const userMessage = req.body.message;

  // Key 3ක් - එකක් Busy / Limit ඉවර නම් අනිත් එක
  const keys = [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_2, process.env.GEMINI_API_KEY_3].filter(Boolean);
  if (keys.length === 0) return res.json({ reply: "API Key is missing in Vercel." });

  // Fast Model 2ක් විතරයි - Slow Loop එකක් නෑ
  const models = ["gemini-2.5-flash-lite", "gemini-2.5-flash"];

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
              systemInstruction: { parts: [{ text: "You are Nova AI. Reply in SAME language as user. For Physics/Maths use LaTeX \\( ... \\) and MARKDOWN TABLES. Keep answer SHORT and clear. Use headings, tables, bullets." }] },
              generationConfig: { maxOutputTokens: 1500, temperature: 0.7 }
            })
          }
        );
        const data = await response.json();
        if (data.candidates && data.candidates[0]) {
          return res.json({ reply: data.candidates[0].content.parts[0].text });
        }
        // Busy / Limit නම් ඊලඟ Key එකට යනවා - නවතින්නේ නෑ
      } catch (e) { continue; }
    }
  }
  return res.json({ reply: "Gemini is busy. Please wait 1 minute and try again." });
};
