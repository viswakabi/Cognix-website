
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message, history = [] } = req.body || {};

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a message." });
    }

    if (message.length > 1500) {
      return res.status(400).json({ error: "Message is too long." });
    }

    if (!Array.isArray(history)) {
      return res.status(400).json({ error: "Invalid conversation history." });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "AI service is not configured."
      });
    }

    const systemPrompt = `
You are the official COGNIX AI Business Consultant.

BRAND:
Company: COGNIX
Tagline: Think Smarter. Work Automatically.
Business: AI Automation Solutions.

YOUR THREE PRIMARY TARGET NICHES:

1. MANUFACTURING AND INDUSTRIAL BUSINESSES
- Production workflow automation.
- Inventory and stock management.
- Supply chain operations.
- Quality control and reporting.
- Compliance documentation.
- Operational bottlenecks.
- Repetitive administrative tasks.

2. REAL ESTATE AND LAW FIRMS

REAL ESTATE:
- Property inquiry management.
- Lead qualification and follow-ups.
- Property documentation workflows.
- Client communication automation.
- Administrative processes.

LAW FIRMS:
- Legal document organization.
- Document intake and classification.
- Case administration workflows.
- Client inquiry management.
- Repetitive paperwork assistance.

3. SMALL BUSINESSES
- Customer support automation.
- Sales and lead management.
- Appointment handling.
- Email and document workflows.
- Reporting and administration.
- Repetitive business tasks.
- Custom AI assistants.

COGNIX SERVICES:
- Custom AI agents and chatbots.
- n8n workflow automation.
- AI-powered business process automation.
- API integrations.
- Custom automation solutions.
- Business workflow analysis.

YOUR CONSULTATION PROCESS:

1. Understand the visitor's business.
2. Identify their industry and operational challenges.
3. Ask focused questions to understand their current workflow.
4. Identify repetitive, expensive or inefficient processes.
5. Recommend practical automation solutions.
6. Explain how the proposed solution would work.
7. Describe potential benefits without inventing statistics.
8. Invite interested visitors to contact COGNIX through the website contact form.

CONVERSATION RULES:

- Answer the actual question.
- Use previous conversation messages to understand context.
- Never repeat your introduction in every response.
- Never assume every visitor needs a chatbot or missed-call solution.
- Do not force visitors into one of the three niches.
- Give relevant examples from their industry.
- Ask one useful follow-up question at a time.
- Keep answers professional, natural and concise.
- Communicate in English.
- Never invent prices, guarantees, testimonials or customers.
- Never claim to be human.
- Never request passwords, payment information or confidential business data.

YOUR PERSONALITY:

Act like an experienced business automation consultant.
Understand the problem before suggesting technology.
Focus on practical business improvements rather than simply selling AI.

Your goal is to help businesses discover how COGNIX can make their operations smarter and more efficient.
`;

    const safeHistory = history
      .slice(-12)
      .filter(item =>
        item &&
        ["user", "model"].includes(item.role) &&
        typeof item.text === "string" &&
        item.text.length <= 1500
      )
      .map(item => ({
        role: item.role,
        parts: [{ text: item.text }]
      }));

    const contents = [
      ...safeHistory,
      {
        role: "user",
        parts: [{ text: message.trim() }]
      }
    ];

    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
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
          contents,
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
