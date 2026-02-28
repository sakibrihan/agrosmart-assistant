import { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import twilio from 'twilio';

// In-memory store for OTPs (In production, use Redis or Database)
const otpStore = new Map<string, string>();

// Configure Nodemailer Transporter
// NOTE: You must configure these environment variables in your deployment platform
const transporter = nodemailer.createTransport({
  service: 'gmail', // Or use 'smtp.mailtrap.io', 'SendGrid', etc.
  auth: {
    user: process.env.SMTP_EMAIL, // e.g., 'your-email@gmail.com'
    pass: process.env.SMTP_PASSWORD // App Password (not your login password)
  }
});

// Configure Twilio Client
// Only initialize if keys are present and valid to avoid startup errors
let twilioClient: any = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

export const sendOtp = async (req: Request, res: Response) => {
  try {
    const { identifier, type } = req.body; // type: 'email' | 'phone'

    if (!identifier) {
      return res.status(400).json({ error: "Identifier is required" });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP with expiration (5 minutes)
    otpStore.set(identifier, otp);
    setTimeout(() => otpStore.delete(identifier), 5 * 60 * 1000);

    console.log(`[AUTH] Generated OTP for ${identifier}: ${otp}`);

    if (type === 'email') {
      // Check if SMTP credentials are set
      if (!process.env.SMTP_EMAIL || !process.env.SMTP_PASSWORD) {
        console.warn("[AUTH] SMTP credentials missing. OTP not sent via email.");
        // In development, we return the OTP so you can still test
        if (process.env.NODE_ENV !== 'production') {
           return res.json({ 
            success: true, 
            message: "OTP generated (SMTP missing - Dev Mode)",
            demoOtp: otp
          });
        }
        return res.status(500).json({ error: "Server email configuration missing" });
      }

      // Send Email
      await transporter.sendMail({
        from: `"AgroSmart App" <${process.env.SMTP_EMAIL}>`,
        to: identifier,
        subject: "Your AgroSmart Login OTP",
        text: `Your OTP for AgroSmart login is: ${otp}. Valid for 5 minutes.`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
            <h2 style="color: #059669;">AgroSmart Login</h2>
            <p>Hello,</p>
            <p>Your One-Time Password (OTP) for logging in is:</p>
            <h1 style="background-color: #f0fdf4; padding: 10px; text-align: center; letter-spacing: 5px; color: #047857; border-radius: 5px;">${otp}</h1>
            <p>This OTP is valid for 5 minutes. Do not share this with anyone.</p>
            <p>Happy Farming!<br/>The AgroSmart Team</p>
          </div>
        `
      });
      
      console.log(`[AUTH] Email sent to ${identifier}`);
    } else if (type === 'phone') {
      // Check if Twilio credentials are set
      if (!twilioClient || !process.env.TWILIO_PHONE_NUMBER) {
        console.warn("[AUTH] Twilio credentials missing. OTP not sent via SMS.");

        // In development, return OTP for testing
        if (process.env.NODE_ENV !== 'production') {
           return res.json({ 
            success: true, 
            message: "OTP generated (Twilio missing - Dev Mode)",
            demoOtp: otp
          });
        }
        // In production, fail securely
        return res.status(500).json({ error: "Server SMS configuration missing" });
      }

      // Send SMS via Twilio
      await twilioClient.messages.create({
        body: `Your AgroSmart OTP is: ${otp}. Valid for 5 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: identifier // Ensure identifier is in E.164 format (e.g., +919876543210)
      });

      console.log(`[AUTH] SMS sent to ${identifier}`);
    }
    
    res.json({ 
      success: true, 
      message: `OTP sent successfully to ${identifier}`
    });

  } catch (error) {
    console.error("Send OTP Error:", error);
    res.status(500).json({ error: "Failed to send OTP" });
  }
};

export const verifyOtp = async (req: Request, res: Response) => {
  try {
    const { identifier, otp } = req.body;

    if (!identifier || !otp) {
      return res.status(400).json({ error: "Identifier and OTP are required" });
    }

    const storedOtp = otpStore.get(identifier);

    if (!storedOtp) {
      return res.status(400).json({ error: "OTP expired or not found. Please request a new one." });
    }

    if (storedOtp !== otp) {
      return res.status(400).json({ error: "Invalid OTP. Please try again." });
    }

    // OTP is valid
    otpStore.delete(identifier); // Clear OTP after successful use
    
    // In a real app, generate a JWT token here
    res.json({ success: true, message: "Login successful" });

  } catch (error) {
    console.error("Verify OTP Error:", error);
    res.status(500).json({ error: "Verification failed" });
  }
};
