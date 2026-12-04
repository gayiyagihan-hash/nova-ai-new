module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ reply: "Method not allowed" });
  const userMessage = req.body.message;
  const GROQ_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_KEY) return res.json({ reply: "GROQ API Key is missing in Vercel." });

  // Groq එකේ දැන් වැඩ කරන Model 3ක් - එකක් නැත්තම් අනිත් එක
  const models = ["openai/gpt-oss-120b", "meta-llama/llama-4-scout-17b-16e-instruct", "llama-3.1-8b-instant"];

  for (let model of models) {
    try {
      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + GROQ_KEY },
          body: JSON.stringify({
            model: model,
            messages: [
              { role: "system", content: "You are Nova AI. Reply in SAME language as user. IMPORTANT: NEVER use LaTeX. NEVER use \\(, \\), \\[, \\], \\frac, $, $$. NEVER show code. Use ONLY plain Unicode math like ChatGPT: θ = s / r, ω = θ / t, Eₖ = ½ Iω², τ = Iα, L = Iω, I₁ω₁ = I₂ω₂, Fᶜ = mv² / r = mrω², T = 2π / ω. Use MARKDOWN TABLES for formulas. Use headings, tables, bullets. Keep answer SHORT and clear." },
              { role: "user", content: userMessage }
            ],
            max_tokens: 1500,
            temperature: 0.7
          })
        }
      );
      const data = await response.json();
      if (data.choices && data.choices[0]) {
        return res.json({ reply: data.choices[0].message.content });
      }
      // Model එක නැත්තම් ඊලඟ Model එකට යනවා
      console.log(model + " failed: " + (data.error ? data.error.message : "no choice"));
    } catch (e) { continue; }
  }
  return res.json({ reply: "Groq is busy. Try again in 10 seconds." });
};
