module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: "Method not allowed" });
  const prompt = req.body.prompt;
  if (!prompt) return res.json({ error: "No prompt" });

  try {
    // Turbo Model - Free, Fast, Busy වෙන්නේ අඩුවෙන්
    const encoded = encodeURIComponent(prompt);
    const seed = Math.floor(Math.random() * 1000000);
    const imageUrl = "https://image.pollinations.ai/prompt/" + encoded + "?model=turbo&width=1024&height=1024&seed=" + seed + "&nologo=true&private=true";
    return res.json({ image: imageUrl });
  } catch (e) {
    return res.json({ error: "Image Error: " + e.message });
  }
};
