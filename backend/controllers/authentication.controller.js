import User from "../models/user.module.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pendingEmailVerificationModule from "../models/pendingEmailVerification.module.js";
import forgetPasswordModule from "../models/forgetPassword.module.js";
import crypto from "crypto"


export const signup = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // check existing user
    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    const checkEmailVerification =
      await pendingEmailVerificationModule.findOne({ email });

    if (!checkEmailVerification ||
      checkEmailVerification.status !== "verified") {
      return res.status(400).json({
        message: "Email Not Verified"
      });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const newUser = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: "user",
      isActive: true
    });

    res.status(201).json({
      success: true,
      message: "User registered",
      data: newUser
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ✅ 1. Check user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid email"
      });
    }

    // ✅ 2. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid password"
      });
    }

    // ✅ 3. Generate token
    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET || "SECRET_KEY",
      { expiresIn: "7d" }
    );

    // ✅ 4. Send response
    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    let Users = await User.find();

    res.status(200).json({
      success: true,
      message: "Users Data Fetch Successfully",
      resultObj: Users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server Error"
    });
  }
};

export const getUserInfo = async (req, res) => {
  res.status(200).json({
    success: true,
    resultObj: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      // profilePic: req.user.profilePic
    }
  });
}

export const updateUserInfo = async (req, res) => {
  try {
    const allowedFields = ["name", "phone"];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password -email");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      resultObj: updatedUser,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, resetToken } = req.body;

    if (!email || !newPassword || !resetToken) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    // Find verified password reset session
    const pendingReset = await forgetPasswordModule.findOne({
      email: email.trim().toLowerCase(),
      status: "verified",
      verificationExpires: { $gt: new Date() },
    });

    if (!pendingReset) {
      return res.status(400).json({
        success: false,
        message: "Password reset session expired",
      });
    }

    // Hash received reset token
    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Verify reset token
    if (pendingReset.verificationTokenHash !== resetTokenHash) {
      return res.status(400).json({
        success: false,
        message: "Invalid reset token",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password
    const updatedUser = await User.findOneAndUpdate(
      { email: pendingReset.email },
      { $set: { password: hashedPassword } },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Delete reset session after successful password update
    await forgetPasswordModule.deleteOne({
      _id: pendingReset._id,
    });

    return res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });

  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password",
    });
  }
};
