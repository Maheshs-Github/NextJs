import { randomInt, createHash } from "node:crypto";
import { NextResponse } from "next/server";
import dbConnect from "@/src/lib/dbConnect";
import UserModel from "@/src/models/user";
import { resend } from "@/src/lib/resend";

const genericResponse = {
  success: true,
  message: "If an account exists for that email, a reset code has been sent.",
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (typeof email !== "string" || !email.trim()) {
      return NextResponse.json({ success: false, message: "Enter a valid email address." }, { status: 400 });
    }

    await dbConnect();
    const normalizedEmail = email.trim();
    const user = await UserModel.findOne({
      email: { $regex: `^${escapeRegex(normalizedEmail)}$`, $options: "i" },
      isVerified: true,
    });
    if (!user) return NextResponse.json(genericResponse);

    const code = randomInt(100000, 1000000).toString();
    user.passwordResetCode = createHash("sha256").update(code).digest("hex");
    user.passwordResetExpiry = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    const { error } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: user.email,
      subject: "Mystery Message | Password reset code",
      html: `<p>Hello ${user.username},</p><p>Your password reset code is <strong>${code}</strong>.</p><p>It expires in 15 minutes. If you did not request this, you can ignore this email.</p>`,
    });
    if (error) {
      user.passwordResetCode = undefined;
      user.passwordResetExpiry = undefined;
      await user.save();
      console.error("Resend password reset error:", error);
      return NextResponse.json({ success: false, message: "Could not send the reset email. Please try again later." }, { status: 502 });
    }

    return NextResponse.json(genericResponse);
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ success: false, message: "Unable to process the request right now." }, { status: 500 });
  }
}
