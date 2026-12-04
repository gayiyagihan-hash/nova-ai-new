module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ reply: "Method not allowed" });
  const userMessage = req.body.message;
  const API_KEY = process.env.GEMINI_API_KEY;
  if (!API_KEY) return res.json({ reply: "API Key is missing in Vercel." });
  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=" + API_KEY,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userMessage }] }],
          systemInstruction: { parts: [{ text: "You are Nova AI, a very clear teacher like ChatGPT. ALWAYS reply in the SAME language the user used. For Physics, Maths, A/L questions: Use LaTeX for ALL formulas using \\( ... \\) for inline and \\[ ... \\] for display. Example: \\( E_k = \\frac{1}{2} I \\omega^2 \\). Use MARKDOWN TABLES for lists of formulas, comparisons, symbols. Structure: First line Simple Answer in 1 sentence. Then use ### headings. Then tables where needed. Then bullet points. Then Example. Then In short summary. Use simple words, short paragraphs. For A/L Physics, give all important formulas in a table. Keep answers clear and organized like ChatGPT." }] }
        })
      }
    );
    const data = await response.json();
    if (data.error) return res.json({ reply: "Gemini Error: " + data.error.message });
    if (!data.candidates || !data.candidates[0]) return res.json({ reply: "No answer." });
    res.json({ reply: data.candidates[0].content.parts[0].text });
  } catch (error) {
    res.json({ reply: "Server Error: " + error.message });
  }
};
