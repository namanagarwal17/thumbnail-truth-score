import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../components/common/ThemeToggle";
import { getUserHistory } from "../services/api";

function HistoryPage() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("User");
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const isAuth = localStorage.getItem("tts-auth");
    const userId = localStorage.getItem("tts-user-id");

    if (!isAuth) {
      navigate("/login");
      return;
    }

    setUserName(localStorage.getItem("tts-user-name") || "User");

    const loadHistory = async () => {
      try {
        setLoading(true);
        setError("");

        if (!userId) {
          setError("User not found. Please login again.");
          setLoading(false);
          return;
        }

        const data = await getUserHistory(userId);
        setHistoryItems(data.history || []);
      } catch (err) {
        setError(err.message || "Failed to load history.");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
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

  const handleViewResult = (item) => {
    const formattedResult = {
      ...item,
      filename: item.image_name,
      thumbnailPreview: item.image_url || null,
    };

    localStorage.setItem("tts-last-result", JSON.stringify(formattedResult));
    navigate("/dashboard/results");
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "Unknown date";
    }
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
                <p>History Workspace</p>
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
              <Link to="/history" className="dashboard-nav-item active">
                History
              </Link>
              <Link to="/profile" className="dashboard-nav-item">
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
          <div className="results-hero">
            <div className="results-hero-left">
              <div className="results-page-badge">History Overview</div>
              <h1>Analysis History</h1>
              <p>
                Review previous thumbnail checks, compare scores, and revisit
                older analysis sessions from one place.
              </p>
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

          <section className="dashboard-panel history-panel">
            <div className="panel-header">
              <h2>Recent Analyses</h2>
              <p>Your saved thumbnail analysis history from the backend database.</p>
            </div>

            {loading ? (
              <p>Loading history...</p>
            ) : error ? (
              <p className="auth-error-text">{error}</p>
            ) : historyItems.length === 0 ? (
              <p>No analysis history found yet.</p>
            ) : (
              <div className="history-list">
                {historyItems.map((item) => (
                  <div className="history-card" key={item.id}>
                    <div className="history-thumb">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : null}
                      <div className="history-thumb-fallback"></div>
                    </div>

                    <div className="history-content">
                      <div className="history-top-row">
                        <h3>{item.title}</h3>
                        <span className="history-date">
                          {formatDate(item.created_at)}
                        </span>
                      </div>

                      <p className="history-text">
                        Extracted Text: {item.extracted_text || "No text extracted"}
                      </p>

                      <div className="history-meta">
                        <div className="history-badge score-pill">
                          Score: {item.truth_score}
                        </div>
                        <div className="history-badge category-pill">
                          {item.category}
                        </div>
                      </div>
                    </div>

                    <div className="history-actions">
                      <button
                        type="button"
                        className="dashboard-secondary-btn results-link-btn"
                        onClick={() => handleViewResult(item)}
                      >
                        View Result
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </section>
  );
}

export default HistoryPage;