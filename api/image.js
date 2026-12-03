module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: "Method not allowed" });
  const prompt = req.body.prompt;
  const API_KEY = process.env.GEMINI_API_KEY;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Generate an image: " + prompt }] }],
          generationConfig: { responseModalities: ["IMAGE"] }
        })
      }
    );
    const data = await response.json();
    if (data.error) return res.json({ error: data.error.message });
    const parts = data.candidates?.[0]?.content?.parts || [];
    for (let p of parts) {
      if (p.inlineData) {
        return res.json({ image: `data:${p.inlineData.mimeType};base64,${p.inlineData.data}` });
      }
    }
    return res.json({ error: "Image එක හැදුනේ නෑ. ආපහු try කරන්න." });
  } catch (e) {
    return res.json({ error: e.message });
  }
};