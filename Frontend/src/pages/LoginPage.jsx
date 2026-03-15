import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";

function LoginPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim()) {
      setError("Please enter your email.");
      return;
    }

    if (!formData.password.trim()) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        email: formData.email,
        password: formData.password,
      };

      const data = await loginUser(payload);

      localStorage.setItem("tts-auth", "true");
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("tts-user-id", String(data.user.id));
      localStorage.setItem("tts-user-name", data.user.name);
      localStorage.setItem("tts-user-email", data.user.email);
      localStorage.setItem("tts-user", JSON.stringify(data.user));

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed.");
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
              <span className="auth-tag">Welcome Back</span>
              <h1>Sign in to continue your thumbnail analysis workflow.</h1>
              <p>
                Access your analyzer dashboard, review previous results, and keep
                your truth scoring workflow organized in one place.
              </p>
            </div>

            <div className="auth-feature-list">
              <div className="auth-feature-card">
                <strong>Fast analysis flow</strong>
                <span>Upload, compare, and review results quickly.</span>
              </div>

              <div className="auth-feature-card">
                <strong>Professional dashboard</strong>
                <span>Clean interface built for demo and presentation use.</span>
              </div>

              <div className="auth-feature-card">
                <strong>Score-based output</strong>
                <span>Get category, score, and explanation clearly.</span>
              </div>
            </div>
          </div>

          <div className="auth-right">
            <div className="auth-card">
              <div className="auth-card-header">
                <h2>Login</h2>
                <p>Enter your details to access the platform.</p>
              </div>

              <form className="auth-form" onSubmit={handleLogin}>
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
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>

                <div className="auth-form-row">
                  <label className="remember-me">
                    <input
                      type="checkbox"
                      name="remember"
                      checked={formData.remember}
                      onChange={handleChange}
                    />
                    <span>Remember me</span>
                  </label>

                  <a href="/" className="auth-link-text">
                    Forgot password?
                  </a>
                </div>

                {error && <p className="auth-error-text">{error}</p>}

                <button
                  type="submit"
                  className="auth-submit-btn"
                  disabled={loading}
                >
                  {loading ? "Signing In..." : "Sign In"}
                </button>
              </form>

              <div className="auth-divider">
                <span>or continue with</span>
              </div>

              <div className="auth-socials">
                <button type="button" className="auth-social-btn">
                  Google
                </button>
                <button type="button" className="auth-social-btn">
                  GitHub
                </button>
              </div>

              <p className="auth-bottom-text">
                Don’t have an account?{" "}
                <Link to="/signup" className="auth-link-text">
                  Create one
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;