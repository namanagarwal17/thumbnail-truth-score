import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../services/api";

function SignupPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!formData.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (!formData.password.trim()) {
      setError("Please enter your password.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    if (!formData.agree) {
      setError("Please accept the terms and platform usage policy.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      };

      const data = await signupUser(payload);

      setSuccessMessage(data.message || "Account created successfully.");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      setError(err.message || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <div className="container auth-container">
        <div className="auth-grid">
          <div className="auth-left">
            <Link to="/" className="auth-brand">
              <div className="auth-brand-logo">T</div>
              <div>
                <h2>Thumbnail Truth Score</h2>
                <p>AI Thumbnail Authenticity Checker</p>
              </div>
            </Link>

            <div className="auth-copy">
              <span className="auth-tag">Get Started</span>
              <h1>Create your account and start analyzing thumbnails.</h1>
              <p>
                Build a cleaner workflow for detecting misleading thumbnails with
                OCR comparison, truth scoring, and result explanations.
              </p>
            </div>

            <div className="auth-feature-list">
              <div className="auth-feature-card">
                <strong>Clean onboarding</strong>
                <span>Simple UI designed for a real product feel.</span>
              </div>

              <div className="auth-feature-card">
                <strong>Prototype ready</strong>
                <span>Ideal for hackathons, demos, and project presentation.</span>
              </div>

              <div className="auth-feature-card">
                <strong>Scalable foundation</strong>
                <span>Frontend built to connect with backend later.</span>
              </div>
            </div>
          </div>

          <div className="auth-right">
            <div className="auth-card">
              <div className="auth-card-header">
                <h2>Sign Up</h2>
                <p>Create your account to begin using the analyzer.</p>
              </div>

              <form className="auth-form" onSubmit={handleSignup}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                </div>

                <label className="remember-me terms-check">
                  <input
                    type="checkbox"
                    name="agree"
                    checked={formData.agree}
                    onChange={handleChange}
                  />
                  <span>I agree to the terms and platform usage policy.</span>
                </label>

                {error && <p className="auth-error-text">{error}</p>}
                {successMessage && (
                  <p className="auth-success-text">{successMessage}</p>
                )}

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={loading}
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </button>
              </form>

              <p className="auth-bottom-text">
                Already have an account?{" "}
                <Link to="/login" className="auth-link-text">
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SignupPage;