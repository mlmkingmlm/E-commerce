import crypto from "crypto";
import User from "../models/user.module.js";
import pendingEmailVerificationModule from "../models/pendingEmailVerification.module.js";
import transporter from "../config/Email.js";
import forgetPasswordModule from "../models/forgetPassword.module.js";

export const sendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            })
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email is Already Registered"
            });
        }

        let pendingUser = await pendingEmailVerificationModule.findOne({
            email: normalizedEmail
        });

        if (pendingUser?.status === "verified" &&
            pendingUser.verificationExpires > new Date()) {

            return res.status(200).json({
                success: true,
                verified: true,
                message: "Email is already verified"
            });
        }

        if (
            pendingUser?.otpSentAt &&
            Date.now() - new Date(pendingUser.otpSentAt).getTime() < 60000
        ) {
            const elapsedTime =
                Date.now() - new Date(pendingUser.otpSentAt).getTime();

            const remainingTime = Math.ceil((60000 - elapsedTime) / 1000);

            return res.status(429).json({
                success: false,
                message: `Please wait ${remainingTime} seconds before requesting another OTP`,
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        const hashedOTP = crypto.createHash("sha256").update(otp).digest("hex")

        const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

        // Save or update temporary record
        if (pendingUser) {
            pendingUser.otp = hashedOTP;
            pendingUser.status = "pending";
            pendingUser.otpExpires = otpExpires;
            pendingUser.verificationExpires = null;
            pendingUser.verifiedAt = null;
            pendingUser.verificationTokenHash = null;
            pendingUser.attempts = 0;
            pendingUser.otpSentAt = new Date();

            await pendingUser.save();

        } else {
            await pendingEmailVerificationModule.create({
                email: normalizedEmail,
                otp: hashedOTP,
                status: "pending",
                otpExpires,
                otpSentAt: new Date(),
                attempts: 0
            });
        }

        // Send OTP email
        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: normalizedEmail,
                subject: "Verify Your Email",
                html: `
                    <div style="font-family:Arial;padding:20px">
                        <h2>Email Verification</h2>
                        <p>Your verification OTP is:</p>
                        <h1 style="letter-spacing:8px">${otp}</h1>
                        <p>This OTP expires in 5 minutes.</p>
                        <p>Do not share this OTP with anyone.</p>
                    </div>
                `
            });

        } catch (emailError) {

            // Remove temporary record if email sending fails
            await pendingEmailVerificationModule.deleteOne({
                email: normalizedEmail
            });

            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: "OTP sent successfully"
        });
    }
    catch (error) {
        console.error("Send OTP Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send OTP"
        });

    }
}

// ==================================
// 2. VERIFY OTP
// ==================================

export const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const pendingUser = await pendingEmailVerificationModule.findOne({
            email: normalizedEmail
        });

        if (!pendingUser) {
            return res.status(404).json({
                success: false,
                message: "Verification request not found. Please request a new OTP."
            });
        }

        if (pendingUser.status === "verified") {
            return res.status(400).json({
                success: false,
                message: "Email already verified"
            });
        }


        // Check OTP expiry
        if (!pendingUser.otpExpires ||
            pendingUser.otpExpires <= new Date()) {

            await pendingEmailVerificationModule.deleteOne({
                _id: pendingUser._id
            });

            return res.status(400).json({
                success: false,
                message: "OTP expired. Please request a new OTP."
            });
        }

        // Maximum 5 attempts
        if (pendingUser.attempts >= 5) {
            return res.status(429).json({
                success: false,
                message: "Maximum attempts reached. Request a new OTP."
            });
        }

        // Hash entered OTP
        const hashedOTP = crypto
            .createHash("sha256")
            .update(String(otp))
            .digest("hex");

        const isValid = crypto.timingSafeEqual(
            Buffer.from(hashedOTP, "hex"),
            Buffer.from(pendingUser.otp, "hex")
        );

        if (!isValid) {
            pendingUser.attempts += 1;
            await pendingUser.save();

            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // Generate verification token
        const verificationToken = crypto
            .randomBytes(32)
            .toString("hex");

        const verificationTokenHash = crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        // Mark email as verified
        pendingUser.status = "verified";
        pendingUser.otp = null;
        pendingUser.otpExpires = null;

        pendingUser.verifiedAt = new Date();

        // Give 20 minutes to complete signup
        pendingUser.verificationExpires = new Date(
            Date.now() + 20 * 60 * 1000
        );

        pendingUser.verificationTokenHash = verificationTokenHash;
        pendingUser.attempts = 0;


        await pendingUser.save();

        return res.status(200).json({
            success: true,
            verified: true,
            verificationToken,
            message: "Email verified successfully"
        });

    } catch (error) {
        console.error("Verify OTP Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to verify OTP"
        });
    }
};


export const sendForgetOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is Required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const findUser = await User.findOne({
            email: normalizedEmail
        });

        if (!findUser) {
            return res.status(404).json({
                success: false,
                message: "This Email is Not Registered"
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        const hashedOTP = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

        // Create or update existing OTP record
        await forgetPasswordModule.findOneAndUpdate(
            { email: normalizedEmail },
            {
                $set: {
                    otp: hashedOTP,
                    status: "pending",
                    otpExpires,
                    otpSentAt: new Date(),
                    attempts: 0
                }
            },
            {
                upsert: true,
                new: true,
                runValidators: true
            }
        );

        // Send OTP email
        try {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: normalizedEmail,
                subject: "Reset Your Password",
                html: `
                    <div style="font-family:Arial;padding:20px">
                        <h2>Password Reset Verification</h2>
                        <p>Your OTP is:</p>
                        <h1 style="letter-spacing:8px">${otp}</h1>
                        <p>This OTP expires in 5 minutes.</p>
                        <p>Do not share this OTP with anyone.</p>
                    </div>
                `
            });

        } catch (emailError) {
            await forgetPasswordModule.updateOne(
                { email: normalizedEmail },
                {
                    $set: { status: "failed" },
                    $unset: { otp: 1, otpExpires: 1 }
                }
            );

            throw emailError;
        }

        // IMPORTANT: Send response to frontend
        return res.status(200).json({
            success: true,
            message: "OTP sent successfully"
        });

    } catch (error) {
        console.error("Send OTP Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send OTP"
        });
    }
};


export const verifyForgetOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const pendingUser = await forgetPasswordModule.findOne({
            email: normalizedEmail
        });

        if (!pendingUser) {
            return res.status(404).json({
                success: false,
                message: "Verification request not found. Please request a new OTP."
            });
        }

        if (pendingUser.status === "verified") {
            return res.status(400).json({
                success: false,
                message: "Email already verified"
            });
        }


        // Check OTP expiry
        if (!pendingUser.otpExpires ||
            pendingUser.otpExpires <= new Date()) {

            await forgetPasswordModule.deleteOne({
                _id: pendingUser._id
            });

            return res.status(400).json({
                success: false,
                message: "OTP expired. Please request a new OTP."
            });
        }

        // Maximum 5 attempts
        if (pendingUser.attempts >= 5) {
            return res.status(429).json({
                success: false,
                message: "Maximum attempts reached. Request a new OTP."
            });
        }

        // Hash entered OTP
        const hashedOTP = crypto
            .createHash("sha256")
            .update(String(otp))
            .digest("hex");

        const isValid = crypto.timingSafeEqual(
            Buffer.from(hashedOTP, "hex"),
            Buffer.from(pendingUser.otp, "hex")
        );

        if (!isValid) {
            pendingUser.attempts += 1;
            await pendingUser.save();

            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // Generate verification token
        const verificationToken = crypto
            .randomBytes(32)
            .toString("hex");

        const verificationTokenHash = crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

        // Mark email as verified
        pendingUser.status = "verified";
        pendingUser.otp = null;
        pendingUser.otpExpires = null;

        pendingUser.verifiedAt = new Date();

        // Give 20 minutes to complete signup
        pendingUser.verificationExpires = new Date(
            Date.now() + 20 * 60 * 1000
        );

        pendingUser.verificationTokenHash = verificationTokenHash;
        pendingUser.attempts = 0;


        await pendingUser.save();

        return res.status(200).json({
            success: true,
            verified: true,
            verificationToken,
            message: "Email verified successfully"
        });

    } catch (error) {
        console.error("Verify OTP Error:", error);

        return res.status(500).json({
            success: false,
            message: `Unable to verify OTP ${error}`
        });
    }
};