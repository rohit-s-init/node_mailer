import express from "express";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json());


const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

// Health Check
app.get("/", (_, res) => {
    res.json({
        success: true,
        message: "Mail Service Running",
    });
});

// Send Email
app.post("/send-email", async (req, res) => {
    console.log("========================================");
    console.log("POST /send-email");
    console.log("========================================");

    try {
        console.log("[1] Request received");

        const key = req.headers["x-api-key"];
        const API_KEY = process.env.API_KEY;

        console.log("[2] API Key Check");
        console.log("Received Key :", key);
        console.log("Expected Key :", API_KEY);

        if (key !== API_KEY) {
            console.log("[3] Unauthorized request");

            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        console.log("[4] API Key verified");

        const { to, subject, html, text } = req.body;

        console.log("[5] Request Body");
        console.log({
            to,
            subject,
            hasHtml: !!html,
            hasText: !!text,
        });

        if (!to || !subject || (!html && !text)) {
            console.log("[6] Missing required fields");

            return res.status(400).json({
                success: false,
                message: "Missing required fields.",
            });
        }

        console.log("[7] Creating transporter");

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
            logger: true,
            debug: true,
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 10000,
        });

        console.log("[8] Transporter created");

        console.log("[9] Verifying SMTP connection...");
        await transporter.verify();
        console.log("[10] SMTP verified");

        console.log("[11] Sending email...");

        const info = await transporter.sendMail({
            from: `"SmartWatch AI" <${process.env.SMTP_USER}>`,
            to,
            subject,
            html,
            text,
        });

        console.log("[12] Email sent successfully");
        console.log(info);

        return res.status(200).json({
            success: true,
            message: "Email sent successfully.",
            messageId: info.messageId,
        });
    } catch (err) {
        console.log("[ERROR] Exception occurred");
        console.error(err);

        return res.status(500).json({
            success: false,
            message: "Failed to send email.",
            error: err.message,
        });
    } finally {
        console.log("========================================");
        console.log("Request Finished");
        console.log("========================================");
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Mail service running on ${PORT}`);
});