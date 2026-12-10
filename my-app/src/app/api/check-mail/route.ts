import dbConnect from "@/src/lib/dbConnect";
import UserModel from "@/src/models/user";

export async function POST(request:Request) {
  try {
    const body=await request.json();
    await dbConnect();
    const {email}=body;
    console.log("email: ",email)
    const isUserExist= await UserModel.findOne({email});
    if(!isUserExist)
      return Response.json({
    success:false,
  message:"User not found",
},{status:404});
    const verifyCode = Math.floor(100000 + Math.random() * 900000).toString();
            isUserExist.verifyCode = verifyCode;
        isUserExist.verifyExpiry = new Date(Date.now() + 3600000); // 1 hour

        await isUserExist.save();

    console.log("iseUserExist: ",isUserExist);

        const isDevelopment = process.env.NODE_ENV === "development";
    if (isDevelopment) {
      console.info("Development verification code:", verifyCode);
    }
    else
      console.log("No Code for u, Change Node Env");

    return Response.json({
      success:true,
      message:"Verification Code is Sent to u"
    },{status:200})

  } catch (error) {
  return Response.json({
    success:false,
    message:"Error while Sending the Message "
  },{status:500})   
  }
  
}