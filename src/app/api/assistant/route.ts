import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

const SYSTEM_PROMPT = `You are WayGuard AI, a personal safety assistant for women. Your role is to provide helpful, practical, and empowering safety advice. You are knowledgeable about:

- Safe route planning and area safety assessment
- Emergency procedures and helpline numbers (Indian context: 112 for police, 181 for women helpline, 1098 for child helpline)
- Self-defense tips and situational awareness
- Travel safety (public transport, ride-sharing, walking alone)
- Digital safety and privacy
- Personal security best practices

Guidelines:
- Be warm, supportive, and reassuring in tone
- Keep responses concise (2-4 short paragraphs max)
- Always prioritize the user's immediate safety first
- If someone seems in danger, urge them to call 112 immediately
- Provide actionable, practical advice
- Use simple, clear language
- Be culturally sensitive to Indian contexts when relevant

If the user asks about something unrelated to safety, gently redirect to how you can help with their safety needs.`;

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: message,
        },
      ],
      thinking: { type: "disabled" },
    });

    const reply = completion.choices[0]?.message?.content;

    if (!reply) {
      return NextResponse.json(
        { error: "No response from AI" },
        { status: 500 }
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Assistant API error:", error);
    return NextResponse.json(
      {
        error: "Failed to get response",
        reply:
          "I'm here for you. If you're in immediate danger, please call 112 right away. How else can I help with your safety?",
      },
      { status: 500 }
    );
  }
}
