module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: "Method not allowed" });
  const prompt = req.body.prompt || "";
  if (!prompt) return res.json({ error: "Prompt එකක් දාන්න." });
  try {
    // Free Image API - Pollinations - Key එකක් ඕන නෑ
    const seed = Math.floor(Math.random() * 1000000);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&seed=${seed}&model=flux&nologo=true`;
    return res.json({ image: imageUrl });
  } catch (e) {
    return res.json({ error: e.message });
  }
};