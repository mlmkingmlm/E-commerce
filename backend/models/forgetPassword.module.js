import mongoose from "mongoose";


const forgatPasswordSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    otp: {
        type: String,
        default: null
    },

    otpSentAt: {
        type: Date,
        default: null
    },

    status: {
        type: String,
        enum: ["pending", "verified"],
        default: "pending"
    },

    otpExpires: {
        type: Date,
    },

    verificationExpires: {
        type: Date,
        default: null
    },

    verifiedAt: {
        type: Date,
        default: null
    },

    verificationTokenHash: {
        type: String,
        default: null
    },

    attempts: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

// Automatically remove expired records
forgatPasswordSchema.index(
    { otpExpires: 1 },
    {
        expireAfterSeconds: 0,
        partialFilterExpression: { status: "pending" }
    }
);

forgatPasswordSchema.index(
    { verificationExpires: 1 },
    {
        expireAfterSeconds: 0,
        partialFilterExpression: { status: "verified" }
    }
);

export default mongoose.model(
    "ForgatPassword", forgatPasswordSchema
)