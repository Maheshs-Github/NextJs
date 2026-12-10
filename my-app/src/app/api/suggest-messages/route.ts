import { NextResponse } from "next/server";
import { gemini } from "../../../lib/gemini";
import { ApiError } from "@google/genai";

export async function POST() {
  try {
    const prompt = `
Generate exactly 3 unique, short, friendly, and engaging mystery messages
that users can share anonymously on social media.

Keep them fun, positive, creative, and conversation-starting.
Avoid offensive, romantic, or inappropriate content.

Return ONLY the 3 messages as a single string,
separated by ||.

Do not include numbering, headings, explanations, or quotation marks.
`;


    const response = await gemini.interactions.create({
      model: "gemini-3.8-flash",
      input: prompt,
    });

    const reply = response.output_text ?? "";
    const suggestions = reply
      .split("||")
      .map((message) => message.trim())
      .filter(Boolean);

    if (suggestions.length !== 3) {
      console.error("Gemini returned an unexpected number of message suggestions.");
      return NextResponse.json(
        {
          success: false,
          message: "Could not generate message ideas. Please try again.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      reply,
      suggestions,
    });

  } catch (error) {
    console.error("Gemini API Error:", error);
    const message = error instanceof ApiError
      ? "The message suggestion service is unavailable. Please try again."
      : "Could not generate message ideas. Please try again.";
    return NextResponse.json(
      { success: false, message },
      { status: 502 }
    );
  }
}
