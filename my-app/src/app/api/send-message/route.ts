import dbConnect from "@/src/lib/dbConnect";
import UserModel, { Message } from "@/src/models/user";
import { NextResponse } from "next/server";
import { usernameValidation } from "@/src/schemas/signupSchema";
import { z } from "zod";

const sendMessageSchema = z.object({
  username: usernameValidation,
  content: z.string().trim().min(1, "Message cannot be empty").max(1000, "Message must be 1000 characters or fewer"),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const result = sendMessageSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: result.error.issues[0]?.message ?? "Invalid message",
        },
        { status: 400 }
      );
    }

    await dbConnect();
    const { username, content } = result.data;
    const user=await UserModel.findOne({username});
    if(!user){
      return NextResponse.json({
        success:false,
        message:"User not found"
      },{status:401})
    }
    if(!user.isAcceptingMessage){
      return NextResponse.json({
        success:false,
        message:"user is not accepting the messages "
      },{status:403})
    }

    const newMessage={content, createdAt:new Date()};
    user.messages.push(newMessage as Message);

    await user.save();

    return NextResponse.json({
      success:true,
      message:"Message Sent Successfully"
    },{status:200})
  } catch (error) {
    console.error("Error while sending a message:", error);
    return NextResponse.json({
      success:false,
      message:"Error while Sending the Message"
    },{status:500})
  }
}