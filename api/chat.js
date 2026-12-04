module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ reply: "Method not allowed" });
  const userMessage = req.body.message;
  const GROQ_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_KEY) return res.json({ reply: "GROQ API Key is missing in Vercel. Add GROQ_API_KEY." });

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + GROQ_KEY },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: "You are Nova AI. Reply in SAME language as user. For Physics/Maths use LaTeX \\( ... \\) and MARKDOWN TABLES. Keep answer SHORT and clear. Use headings, tables, bullets." },
            { role: "user", content: userMessage }
          ],
          max_tokens: 1500,
          temperature: 0.7
        })
      }
    );
    const data = await response.json();
    if (data.error) return res.json({ reply: "Groq Error: " + data.error.message });
    if (!data.choices || !data.choices[0]) return res.json({ reply: "No answer." });
    res.json({ reply: data.choices[0].message.content });
  } catch (error) {
    res.json({ reply: "Server Error: " + error.message });
  }
};
