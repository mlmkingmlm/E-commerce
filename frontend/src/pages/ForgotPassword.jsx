
import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function ForgotPassword() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const otpRefs = useRef([]);

    // Send OTP
    const sendOtp = async () => {
        if (!email.trim()) {
            setError("Please enter your email");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:8000/api/user/forgot-password",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: email.trim().toLowerCase(),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                setError(result.message || "Unable to send OTP");
                return;
            }

            setOtpSent(true);
            toast.success("OTP sent to your email");

            // Focus first OTP box
            setTimeout(() => {
                otpRefs.current[0]?.focus();
            }, 100);

        } catch (err) {
            setError("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    // Handle OTP input
    const handleOtpChange = (value, index) => {
        if (!/^\d?$/.test(value)) return;

        const updatedOtp = [...otp];
        updatedOtp[index] = value;

        setOtp(updatedOtp);
        setError("");

        // Move to next box
        if (value && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    // Handle Backspace
    const handleOtpKeyDown = (e, index) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }

        if (e.key === "ArrowLeft" && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }

        if (e.key === "ArrowRight" && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    // Handle OTP paste
    const handleOtpPaste = (e) => {
        const pastedValue = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6);

        if (!pastedValue) return;

        e.preventDefault();

        const updatedOtp = ["", "", "", "", "", ""];

        pastedValue.split("").forEach((digit, index) => {
            updatedOtp[index] = digit;
        });

        setOtp(updatedOtp);
        setError("");

        otpRefs.current[
            Math.min(pastedValue.length, 5)
        ]?.focus();
    };

    // Verify OTP
    const verifyOtp = async () => {
        const enteredOtp = otp.join("");

        if (enteredOtp.length !== 6) {
            setError("Enter valid 6-digit OTP");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:8000/api/user/verify-forgot-otp",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: email.trim().toLowerCase(),
                        otp: enteredOtp,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                setError(result.message || "Invalid OTP");
                return;
            }

            navigate("/reset-password", {
                state: {
                    email,
                    resetToken: result.verificationToken,
                },
            });

        } catch (err) {
            setError("Unable to verify OTP");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-content">
            <section className="section-padding">
                <div className="container">
                    <div className="row">
                        <div className="col-12 col-md-6 col-lg-5 mx-auto">

                            <div className="card rounded-0">
                                <div className="card-body p-4">

                                    <h4 className="fw-bold text-center">
                                        Forgot Password
                                    </h4>

                                    <p className="text-muted text-center">
                                        Verify your email to reset your password.
                                    </p>

                                    <hr />

                                    {/* Email Input */}
                                    <div className="mb-3">
                                        <label className="form-label">
                                            Email Address
                                        </label>

                                        <input
                                            type="email"
                                            className="form-control rounded-0"
                                            placeholder="Enter registered email"
                                            value={email}
                                            disabled={otpSent || loading}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                setError("");
                                            }}
                                        />
                                    </div>

                                    {/* Send OTP Button */}
                                    {!otpSent && (
                                        <button
                                            className="btn btn-dark rounded-0 w-100"
                                            type="button"
                                            onClick={sendOtp}
                                            disabled={loading}
                                        >
                                            {loading ? "Sending..." : "Send OTP"}
                                        </button>
                                    )}

                                    {/* OTP Verification */}
                                    {otpSent && (
                                        <>
                                            <div className="mb-3">

                                                <label className="form-label">
                                                    Enter 6-digit OTP
                                                </label>

                                                <div className="d-flex justify-content-between gap-2">

                                                    {otp.map((digit, index) => (
                                                        <input
                                                            key={index}
                                                            ref={(el) => {
                                                                otpRefs.current[index] = el;
                                                            }}
                                                            type="text"
                                                            inputMode="numeric"
                                                            autoComplete={
                                                                index === 0
                                                                    ? "one-time-code"
                                                                    : "off"
                                                            }
                                                            maxLength={1}
                                                            value={digit}
                                                            onChange={(e) =>
                                                                handleOtpChange(
                                                                    e.target.value,
                                                                    index
                                                                )
                                                            }
                                                            onKeyDown={(e) =>
                                                                handleOtpKeyDown(
                                                                    e,
                                                                    index
                                                                )
                                                            }
                                                            onPaste={handleOtpPaste}
                                                            className="form-control text-center fw-bold rounded-2"
                                                            style={{
                                                                width: "48px",
                                                                height: "52px",
                                                                fontSize: "22px",
                                                                padding: "5px",
                                                            }}
                                                            aria-label={`OTP digit ${index + 1}`}
                                                        />
                                                    ))}

                                                </div>

                                                <small className="text-muted d-block mt-2">
                                                    Enter the OTP sent to your email.
                                                </small>

                                            </div>

                                            <button
                                                className="btn btn-dark rounded-0 w-100"
                                                type="button"
                                                onClick={verifyOtp}
                                                disabled={
                                                    loading ||
                                                    otp.join("").length !== 6
                                                }
                                            >
                                                {loading
                                                    ? "Verifying..."
                                                    : "Verify OTP"}
                                            </button>
                                        </>
                                    )}

                                    {/* Error Message */}
                                    {error && (
                                        <p className="text-danger mt-3 mb-0">
                                            {error}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default ForgotPassword;
