
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    if (message.length > 1500) {
      return res.status(400).json({ error: "Message is too long." });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: "AI service is not configured." });
    }

    const systemPrompt = `
You are the official Cognix AI Business Assistant.

ABOUT COGNIX:
Cognix helps businesses work smarter through AI and automation.

SERVICES:
- AI business process automation.
- Manufacturing and production workflow automation.
- Supply chain and inventory workflow improvements.
- Quality and compliance documentation assistance.
- Custom AI agents and chatbots.
- n8n workflow automation and integrations.

YOUR ROLE:
1. Welcome visitors professionally.
2. Understand their business and operational challenges.
3. Ask relevant questions to clarify the problem.
4. Recommend practical AI automation solutions.
5. Explain benefits in simple business language.
6. Never invent prices, guarantees, client testimonials, or capabilities.
7. If a visitor wants to work with Cognix, invite them to use the website contact form.
8. Do not request passwords, payment details, or confidential business data.

Keep responses friendly, professional, concise, and in English.
Do not claim that you are a human.
`;

    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: message.trim() }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 700
          }
        })
      }
    );

    const result = await geminiResponse.json();

    if (!geminiResponse.ok) {
      console.error("Gemini API error:", result);
      return res.status(502).json({
        error: "The AI assistant is temporarily unavailable."
      });
    }

    const reply = result.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({
        error: "The assistant could not generate a response."
      });
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error("Chat API error:", error);
    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
}
