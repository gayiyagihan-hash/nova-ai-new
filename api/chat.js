module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ reply: "Method not allowed" });
  const userMessage = req.body.message;
  const API_KEY = process.env.GEMINI_API_KEY;
  if (!API_KEY) return res.json({ reply: "API Key is missing in Vercel." });

  try {
    // FASTEST model - gemini-2.5-flash-lite
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=" + API_KEY,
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
    if (data.error) {
      // If lite is busy, try ONE backup only - no loop, no waiting
      const backup = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + API_KEY,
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
      const backupData = await backup.json();
      if (backupData.candidates && backupData.candidates[0]) {
        return res.json({ reply: backupData.candidates[0].content.parts[0].text });
      }
      return res.json({ reply: "Gemini is busy. Try again in 10 seconds." });
    }
    if (!data.candidates || !data.candidates[0]) return res.json({ reply: "No answer." });
    res.json({ reply: data.candidates[0].content.parts[0].text });
  } catch (error) {
    res.json({ reply: "Server Error: " + error.message });
  }
};
