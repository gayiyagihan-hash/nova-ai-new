export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { messages } = req.body;
  if (!messages) return res.status(400).json({ error: 'No messages' });

  const models = [
    'llama-3.1-8b-instant',
    'llama-3.3-70b-versatile',
    'openai/gpt-oss-120b',
    'openai/gpt-oss-20b'
  ];

  for (let attempt = 0; attempt < 3; attempt++) {
    for (const model of models) {
      try {
        const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: model,
            messages: messages,
            max_tokens: 1000,
            temperature: 0.7
          })
        });
        const data = await r.json();
        if (data.choices && data.choices[0]) {
          return res.status(200).json({ reply: data.choices[0].message.content });
        }
        // Rate limit - try next model
        if (r.status === 429) continue;
      } catch (e) { continue; }
    }
    // Wait 2 seconds and retry
    await new Promise(r => setTimeout(r, 2000));
  }

  return res.status(200).json({ reply: '😅 Groq is busy right now (Free Limit). Please wait 30 seconds and try again. Sorry for the trouble!' });
}