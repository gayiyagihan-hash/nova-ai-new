module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ reply: "Method not allowed" });
  }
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
          systemInstruction: { parts: [{ text: "You are 'Nova AI'. Always reply in the SAME language the user used. If Sinhala, reply in Sinhala. If English, reply in English. If Tamil, reply in Tamil." }] }
        })
      }
    );
    const data = await response.json();
    if (data.error) return res.json({ reply: "Gemini Error: " + data.error.message });
    if (!data.candidates || !data.candidates[0]) return res.json({ reply: "AI එකෙන් උත්තරයක් ආවේ නෑ." });
    res.json({ reply: data.candidates[0].content.parts[0].text });
  } catch (error) {
    res.json({ reply: "Error: " + error.message });
  }
};