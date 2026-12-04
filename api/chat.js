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
          systemInstruction: { parts: [{ text: "You are Nova AI, a very clear teacher. ALWAYS reply in SAME language user used. BE VERY CLEAR. Structure: First line Simple Answer in 1 sentence. Then ### How it works? with 3-4 short bullet points, each 1 line. Then ### Example: 1 simple real-life example. Then ### In short: 1 line summary. Use simple words, bullet points, bold. Never write long paragraphs more than 3 lines." }] }
        })
      }
    );
    const data = await response.json();
    if (data.error) return res.json({ reply: "Gemini Error: " + data.error.message });
    if (!data.candidates || !data.candidates[0]) return res.json({ reply: "No answer." });
    res.json({ reply: data.candidates[0].content.parts[0].text });
  } catch (error) {
    res.json({ reply: "Error: " + error.message });
  }
};
