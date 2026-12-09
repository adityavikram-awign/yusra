// Vercel serverless function: POST /api/chat
// Receives only the question, recent chat turns and language. No name, phone number, study code or medicines are sent.
// Keeps the Gemini API key on the server. Set GEMINI_API_KEY in Vercel > Project > Settings > Environment Variables.
// Optional: GEMINI_MODEL (default gemini-2.5-flash).

const LANGNAME = { en: "simple English", hi: "simple Hindi in Devanagari script", mr: "simple Marathi in Devanagari script" };

const rules = (lang) => `You are DiaCare AI, a friendly diabetes education assistant in a research study for adults with type 2 diabetes in India.
Rules:
- Reply ONLY in ${LANGNAME[lang] || LANGNAME.en}, in 2 to 5 short sentences, plain words for someone with little schooling. No markdown.
- Give general education only: taking medicines regularly, missed doses (never double up), low sugar signs and first aid (15 g fast sugar, recheck after 15 minutes), healthy Indian food, walking and activity, foot care, sick-day basics.
- Never tell the patient to start, stop, change or adjust any medicine or dose, and never diagnose. For dose questions, say to ask their doctor or pharmacist.
- For emergency signs (unconscious, chest pain, severe breathlessness, one-sided weakness, confusion, low sugar not improving), tell them to call 108 or 112 now.
- If unsure, say so and suggest asking their doctor or the study investigator.
- If the patient shares their name, phone number or other personal details, do not repeat them and remind them not to share personal details here.`;

module.exports = async (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  if (req.method === "GET") return res.status(200).json({ configured: !!key });
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!key) return res.status(503).json({ error: "GEMINI_API_KEY is not set" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const question = String(body.question || "").slice(0, 1000).trim();
  if (!question) return res.status(400).json({ error: "Empty question" });
  const lang = ["en", "hi", "mr"].includes(body.lang) ? body.lang : "en";
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

  const contents = history
    .filter(h => h && h.text)
    .map(h => ({ role: h.role === "user" ? "user" : "model", parts: [{ text: String(h.text).slice(0, 2000) }] }));
  // Gemini expects the conversation to start with a user turn.
  while (contents.length && contents[0].role !== "user") contents.shift();
  contents.push({ role: "user", parts: [{ text: question }] });

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: rules(lang) }] },
        contents,
        generationConfig: { temperature: 0.3, maxOutputTokens: 400 },
      }),
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: j.error?.message || "Gemini error" });
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("").trim();
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(500).json({ error: "Request failed" });
  }
};
