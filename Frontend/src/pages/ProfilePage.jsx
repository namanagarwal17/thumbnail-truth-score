import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../components/common/ThemeToggle";
import { getUserHistory } from "../services/api";

function ProfilePage() {
  const navigate = useNavigate();

  const [userName, setUserName] = useState("User");
  const [userEmail, setUserEmail] = useState("user@example.com");
  const [userId, setUserId] = useState(null);

  const [totalAnalyses, setTotalAnalyses] = useState(0);
  const [averageScore, setAverageScore] = useState(0);
  const [latestCategory, setLatestCategory] = useState("No Data");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const isAuth = localStorage.getItem("tts-auth");

    if (!isAuth) {
      navigate("/login");
      return;
    }

    const storedUserId = localStorage.getItem("tts-user-id");
    const storedUserName = localStorage.getItem("tts-user-name");
    const storedUserEmail = localStorage.getItem("tts-user-email");

    setUserId(storedUserId || null);
    setUserName(storedUserName || "User");
    setUserEmail(storedUserEmail || "user@example.com");

    const loadProfileSummary = async () => {
      try {
        setLoading(true);
        setError("");

        if (!storedUserId) {
          setError("User not found. Please login again.");
          setLoading(false);
          return;
        }

        const data = await getUserHistory(storedUserId);
        const history = data.history || [];

        setTotalAnalyses(history.length);

        if (history.length > 0) {
          const totalScore = history.reduce(
            (sum, item) => sum + (item.truth_score || 0),
            0
          );

          const avg = Math.round(totalScore / history.length);
          setAverageScore(avg);

          setLatestCategory(history[0]?.category || "No Data");
        } else {
          setAverageScore(0);
          setLatestCategory("No Data");
        }
      } catch (err) {
        setError(err.message || "Failed to load profile summary.");
      } finally {
        setLoading(false);
      }
    };

    loadProfileSummary();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("tts-auth");
    localStorage.removeItem("tts-user-id");
    localStorage.removeItem("tts-user-name");
    localStorage.removeItem("tts-user-email");
    localStorage.removeItem("tts-user");
    localStorage.removeItem("access_token");
    localStorage.removeItem("tts-last-result");
    navigate("/login");
  };

  return (
    <section className="dashboard-page">
      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <div>
            <Link to="/" className="dashboard-brand">
              <div className="dashboard-brand-logo">T</div>
              <div>
                <h2>Thumbnail Truth Score</h2>
                <p>Profile Workspace</p>
              </div>
            </Link>

            <nav className="dashboard-nav">
              <Link to="/dashboard" className="dashboard-nav-item">
                Overview
              </Link>
              <Link to="/dashboard" className="dashboard-nav-item">
                Analyzer
              </Link>
              <Link to="/dashboard/results" className="dashboard-nav-item">
                Results
              </Link>
              <Link to="/history" className="dashboard-nav-item">
                History
              </Link>
              <Link to="/profile" className="dashboard-nav-item active">
                Profile
              </Link>
            </nav>
          </div>

          <div className="sidebar-user-mini">
            <div className="sidebar-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h4>{userName}</h4>
              <p>Active User</p>
            </div>
          </div>
        </aside>

        <main className="dashboard-main">
          <div className="profile-topbar">
            <div>
              <div className="profile-page-badge">Account</div>
              <h1>Profile</h1>
              <p>Manage your account details and workspace settings.</p>
            </div>

            <div className="dashboard-topbar-right">
              <ThemeToggle />
              <Link to="/dashboard" className="dashboard-secondary-btn results-link-btn">
                Back to Dashboard
              </Link>
              <button className="dashboard-logout-top" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>

          {error && <p className="auth-error-text">{error}</p>}

          <div className="profile-clean-grid">
            <section className="profile-clean-main">
              <div className="profile-strip">
                <div className="profile-strip-left">
                  <div className="profile-clean-avatar">
                    {userName.charAt(0).toUpperCase()}
                  </div>

                  <div className="profile-strip-info">
                    <div className="profile-strip-head">
                      <h2>{userName}</h2>
                      <span className="profile-status-tag">Active</span>
                    </div>

                    <p>{userEmail}</p>

                    <div className="profile-inline-tags">
                      <span>Thumbnail Analyst</span>
                      <span>Prototype User</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="profile-clean-section">
                <div className="profile-section-head">
                  <h3>Account Details</h3>
                </div>

                <div className="profile-detail-rows">
                  <div className="profile-detail-row">
                    <span>Full Name</span>
                    <strong>{userName}</strong>
                  </div>

                  <div className="profile-detail-row">
                    <span>Email Address</span>
                    <strong>{userEmail}</strong>
                  </div>

                  <div className="profile-detail-row">
                    <span>User ID</span>
                    <strong>{userId || "Not Available"}</strong>
                  </div>

                  <div className="profile-detail-row">
                    <span>Account Type</span>
                    <strong>Prototype User</strong>
                  </div>
                </div>
              </div>

              <div className="profile-clean-section">
                <div className="profile-section-head">
                  <h3>Quick Actions</h3>
                </div>

                <div className="profile-clean-actions">
                  <button className="profile-clean-btn" type="button">
                    Edit Profile
                  </button>
                  <button className="profile-clean-btn" type="button">
                    Download Report
                  </button>
                  <button className="profile-clean-btn" type="button">
                    Preferences
                  </button>
                </div>
              </div>
            </section>

            <aside className="profile-clean-side">
              <div className="profile-summary-panel">
                <div className="profile-section-head">
                  <h3>Workspace Summary</h3>
                </div>

                {loading ? (
                  <p>Loading summary...</p>
                ) : (
                  <div className="profile-summary-list">
                    <div className="profile-summary-row">
                      <span>Total Analyses</span>
                      <strong>{totalAnalyses}</strong>
                    </div>

                    <div className="profile-summary-row">
                      <span>Average Truth Score</span>
                      <strong>{averageScore}</strong>
                    </div>

                    <div className="profile-summary-row">
                      <span>Latest Category</span>
                      <strong>{latestCategory}</strong>
                    </div>

                    <div className="profile-summary-row">
                      <span>Theme Support</span>
                      <strong>Enabled</strong>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </main>
      </div>
    </section>
  );
}

export default ProfilePage;