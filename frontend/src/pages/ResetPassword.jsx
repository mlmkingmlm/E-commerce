
import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Reset token received after OTP verification
  const resetToken = location.state?.resetToken;
  const email = location.state?.email;

  useEffect(() => {
    if (!resetToken && !email) {
      navigate("/forgot-password")
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      toast.error("Please fill all fields");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (!resetToken || !email) {
      toast.error("Password reset session expired. Verify OTP again.");
      navigate("/forgot-password");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:8000/api/user/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            newPassword: password,
            resetToken,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        toast.error(result.message || "Unable to reset password");
        return;
      }

      toast.success("Password updated successfully");

      navigate("/login", { replace: true });

    } catch (error) {
      console.error("Reset Password Error:", error);
      toast.error("Something went wrong");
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
                    Reset Password
                  </h4>

                  <p className="text-muted text-center">
                    Enter your new password below.
                  </p>

                  <hr />

                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label">
                        New Password
                      </label>

                      <input
                        type="password"
                        className="form-control rounded-0"
                        placeholder="Enter new password"
                        value={password}
                        onChange={(e) =>
                          setPassword(e.target.value)
                        }
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">
                        Confirm Password
                      </label>

                      <input
                        type="password"
                        className="form-control rounded-0"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) =>
                          setConfirmPassword(e.target.value)
                        }
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-dark rounded-0 w-100"
                      disabled={loading}
                    >
                      {loading
                        ? "Updating..."
                        : "Update Password"}
                    </button>
                  </form>

                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ResetPassword;
