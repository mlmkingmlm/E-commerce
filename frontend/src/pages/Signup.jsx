import React, { useState, useEffect, useRef } from 'react'
import Breadcrup from '../component/Breadcrup'
import FormValidator from '../../validators/FormValidators';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from "react-toastify";

function Signup() {
  let navigate = useNavigate();
  const [user, setUser] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    cpassword: "",
    consent: false
  });

  const [otp, setOtp] = useState("");
  const otpRefs = useRef([])
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [verificationToken, setVerificationToken] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [emailError, setEmailError] = useState("");
  const [verifyEmailError, setverifyEmailError] = useState("")
  const [otpSentMsg, setOtpSentMsg] = useState("")

  let [errorMessage, setErrorMessage] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    consent: "",
    cpassword: ""
  })

  let [show, setShow] = useState(false)

  function getdata(e) {
    let { name, value, checked } = e.target;

    const updatedValue = name === "concent" ? checked : value;

    setUser((pre) => ({
      ...pre,
      [name]: updatedValue
    }))

    setErrorMessage((prev) => ({
      ...prev,
      [name]:
        name === "consent"
          ? (checked ? "" : "Please give your consent for login")
          : name === "cpassword"
            ? (value === user.password ? "" : "Confirm password does not match with password")
            : FormValidator(e)
    }));
  }

  const sendOtp = async () => {
    const email = user.email.trim().toLowerCase();

    if (!email) {
      setEmailError("Please enter your email");
      return;
    }

    try {
      setOtpLoading(true);
      setEmailError("");

      const res = await fetch(
        "http://localhost:8000/api/user/send-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        setEmailError(result.message || "Unable to send OTP");
        return;
      }

      setOtpSent(true);
      setOtpSentMsg(result.message)
      setOtp("");
      setOtpTimer(60);
      if (result.verified) {
        setEmailVerified(true);
      }

      toast.success(result.message);
    } catch (error) {
      console.error("Send OTP Error:", error);
      setEmailError("Unable to send OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };


  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const updatedOtp = otp.split("");
    updatedOtp[index] = value;

    const newOtp = updatedOtp.join("").padEnd(6, "").slice(0, 6);

    setOtp(newOtp);
    setverifyEmailError("");

    // Next input focus
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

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

  const handleOtpPaste = (e) => {
    const pastedOtp = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedOtp) return;

    e.preventDefault();

    setOtp(pastedOtp);
    setverifyEmailError("");

    otpRefs.current[Math.min(pastedOtp.length, 5)]?.focus();
  };


  const verifyOtp = async () => {
    if (otp.length !== 6) {
      setEmailError("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      setOtpLoading(true);
      setEmailError("");

      const res = await fetch(
        "http://localhost:8000/api/user/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: user.email.trim().toLowerCase(),
            otp,
          }),
        }
      );

      const result = await res.json();

      if (!res.ok || !result.success) {
        setverifyEmailError(result.message || "Invalid OTP");
        return;
      }

      setEmailVerified(true);
      setOtpSent(false);
      setVerificationToken(result.verificationToken);

      setOtp("");
      setEmailError("");

      toast.success("Email verified successfully");
    } catch (error) {
      console.error("Verify OTP Error:", error);
      setverifyEmailError("Unable to verify OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  useEffect(() => {
    if (otpTimer <= 0) return;

    const timer = setInterval(() => {
      setOtpTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [otpTimer]);

  async function postData(e) {
    e.preventDefault()
    let error = Object.values(errorMessage).find(x => x !== "")
    if (error)
      setShow(true)
    else if (user.password !== user.cpassword) {
      setShow(true)
      setErrorMessage(old => {
        return {
          ...old,
          "password": "Password And Confirm Password Does Not Match"
        }
      })

    }
    else {
      let response = await fetch(`http://localhost:8000/api/user/create`, {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          name: user.name,
          phone: user.phone,
          email: user.email,
          password: user.password,
        })
      })
      let data = await response.json()

      if (data.message === "User already exists") {
        toast.warning("User already exists");
      }
      else if (data.success) {
        toast.success("Account created successfully");

        setTimeout(() => {
          navigate("/login");
        }, 1500);
      }
      else {
        toast.error("Something went wrong");
      }
    }
  }
  return (
    <>
      {/*start page content*/}
      <div className="page-content">
        <Breadcrup title="Register-Page" />
        {/*start product details*/}
        <section className="section-padding">
          <div className="container">
            <div className="row">
              <div className="col-12 col-lg-8 col-xl-8 col-xxl-8 mx-auto">
                <div className="card rounded-0">
                  <div className="card-body p-4">
                    <h4 className="mb-0 fw-bold text-center">Registration</h4>
                    <hr />

                    <form onSubmit={postData}>
                      <div className="row g-4">
                        <div className="col-md-6">
                          <label htmlFor="exampleName" className="form-label">
                            Name
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-0"
                            id="exampleName"
                            name='name'
                            onChange={(e)=>getdata(e)}
                          />
                          {errorMessage.name ? <p className='text-danger'>{errorMessage.name}</p> : ""}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="exampleMobile" className="form-label">
                            Phone Number
                          </label>
                          <input
                            type="text"
                            maxLength={10}
                            className="form-control rounded-0"
                            id="exampleMobile"
                            name='phone'
                            onChange={(e)=>getdata(e)}
                          />
                          {errorMessage.phone ? <p className='text-danger fs'>{errorMessage.phone}</p> : ""}
                        </div>
                        <div className="col-12">
                          <label htmlFor="exampleEmail" className="form-label">
                            Email ID
                          </label>

                          <div className="d-flex gap-2">
                            <input
                              type="email"
                              className="form-control rounded-0"
                              id="exampleEmail"
                              name="email"
                              disabled={emailVerified}
                              onChange={(e) => {
                                getdata(e);
                                setEmailVerified(false);
                                setOtpSent(false);
                                setVerificationToken("");
                                setOtp("");
                                setEmailError("");
                                setOtpTimer(0)
                              }}
                            />

                            <button
                              type="button"
                              className="btn btn-dark rounded-0"
                              onClick={sendOtp}
                              disabled={otpLoading || emailVerified || otpTimer > 0}
                            >
                              {emailVerified
                                ? "Verified"
                                : otpLoading
                                  ? "Sending..."
                                  : otpTimer > 0
                                    ? `Resend (${otpTimer}s)`
                                    : otpSent
                                      ? "Resend OTP"
                                      : "Send OTP"}
                            </button>
                          </div>

                          {errorMessage.email && (
                            <p className="text-danger">{errorMessage.email}</p>
                          )}
                          {emailError.length > 0 && (
                            <p className="text-danger mt-1">
                              {emailError}
                            </p>
                          )}
                          {otpSent && (
                            <p className="text-success mt-1">
                              {otpSentMsg}
                            </p>
                          )}

                        </div>

                        {otpSent && !emailVerified && (
                          <div className="col-12">

                            <label className="form-label">
                              Enter 6-digit OTP
                            </label>

                            <div className="d-flex gap-2">

                              {Array.from({ length: 6 }).map((_, index) => (
                                <input
                                  key={index}
                                  ref={(el) => {
                                    otpRefs.current[index] = el;
                                  }}
                                  type="text"
                                  inputMode="numeric"
                                  autoComplete={index === 0 ? "one-time-code" : "off"}
                                  maxLength={1}
                                  value={otp[index] || ""}
                                  onChange={(e) =>
                                    handleOtpChange(e.target.value, index)
                                  }
                                  onKeyDown={(e) =>
                                    handleOtpKeyDown(e, index)
                                  }
                                  onPaste={handleOtpPaste}
                                  className="form-control text-center fw-bold rounded-2"
                                  style={{
                                    width: "50px",
                                    height: "55px",
                                    fontSize: "22px",
                                    padding: "5px"
                                  }}
                                  aria-label={`OTP digit ${index + 1}`}
                                />
                              ))}

                            </div>

                            <button
                              type="button"
                              className="btn btn-dark rounded-0 mt-3"
                              onClick={verifyOtp}
                              disabled={otp.length !== 6 || otpLoading}
                            >
                              {otpLoading ? "Verifying..." : "Verify OTP"}
                            </button>

                          </div>
                        )}

                        {verifyEmailError.length > 0 && (
                          <p className="text-danger mt-1">
                            {verifyEmailError}
                          </p>
                        )}
                        <div className="col-md-6">
                          <label htmlFor="examplePassword" className="form-label">
                            Password
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-0"
                            id="examplePassword"
                            name='password'
                            onChange={getdata}
                          />
                          {errorMessage.password ? <p className='text-danger'>{errorMessage.password}</p> : ""}
                        </div>
                        <div className="col-md-6">
                          <label htmlFor="examplePassword" className="form-label">
                            Confirm Password
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-0"
                            name='cpassword'
                            onChange={(e) => getdata(e)}
                          />
                          {errorMessage.cpassword ? <p className='text-danger'>{errorMessage.cpassword}</p> : ""}
                        </div>
                        <div className="col-12">
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              defaultValue=""
                              id="flexCheckDefault"
                              name='consent'
                              onChange={getdata}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="flexCheckDefault"
                            >
                              I agree to Terms and Conditions
                            </label>
                            {show && errorMessage.consent ? <p className='text-danger'>{errorMessage.consent}</p> : ""}
                          </div>
                        </div>
                        <div className="col-12">
                          <hr className="my-0" />
                        </div>
                        <div className="col-12">
                          <button
                            type="submit"
                            className="btn btn-dark rounded-0 btn-ecomm w-100"
                            disabled={!emailVerified}
                          >
                            Sign Up
                          </button>
                        </div>
                        <div className="col-12 text-center">
                          <p className="mb-0 rounded-0 w-100">
                            Already have an account?{" "}
                            <Link to="/login" className="text-danger">
                              Sign In
                            </Link>
                          </p>
                        </div>
                      </div>
                      {/*-end row*/}
                    </form>
                  </div>
                </div>
              </div>
            </div>
            {/*end row*/}
          </div>
        </section>
        {/*start product details*/}
      </div>
      {/*end page content*/}
    </>

  )
}

export default Signup
