import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../components/common/ThemeToggle";

function ResultsPage() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("User");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const isAuth = localStorage.getItem("tts-auth");

    if (!isAuth) {
      navigate("/login");
      return;
    }

    setUserName(localStorage.getItem("tts-user-name") || "User");

    const storedResult = localStorage.getItem("tts-last-result");
    if (storedResult) {
      setResult(JSON.parse(storedResult));
    }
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

  const score = result?.truth_score || 0;

  const getScoreClass = () => {
    if (score <= 34) return "compact-score-danger";
    if (score <= 69) return "compact-score-warning";
    return "compact-score-success";
  };

  const formatList = (items) => {
    if (!items || !items.length) return "None";
    return items.join(", ");
  };

  const getConfidenceText = () => {
    if (result?.ocr_confidence === undefined || result?.ocr_confidence === null) {
      return "N/A";
    }

    const value = Number(result.ocr_confidence);

    if (value >= 0.7) return `${value} (High)`;
    if (value >= 0.45) return `${value} (Medium)`;
    return `${value} (Low)`;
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
                <p>Results Workspace</p>
              </div>
            </Link>

            <nav className="dashboard-nav">
              <Link to="/dashboard" className="dashboard-nav-item">
                Overview
              </Link>
              <Link to="/dashboard" className="dashboard-nav-item">
                Analyzer
              </Link>
              <Link to="/dashboard/results" className="dashboard-nav-item active">
                Results
              </Link>
              <Link to="/history" className="dashboard-nav-item">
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
          <div className="compact-results-topbar">
            <div>
              <div className="compact-results-badge">Analysis Complete</div>
              <h1>Result</h1>
              <p>Review thumbnail analysis and compared metadata.</p>
            </div>

            <div className="dashboard-topbar-right">
              <ThemeToggle />
              <Link
                to="/dashboard"
                className="dashboard-secondary-btn results-link-btn"
              >
                Back to Analyzer
              </Link>
              <button className="dashboard-logout-top" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>

          {result ? (
            <>
              <div className="compact-results-layout">
                <section className="compact-preview-card">
                  <div className="compact-section-head">
                    <h2>Thumbnail Preview</h2>
                    <p>Uploaded image used in this analysis.</p>
                  </div>

                  <div className="compact-thumbnail-box">
                    {result.thumbnailPreview ? (
                      <img src={result.thumbnailPreview} alt="Analyzed thumbnail" />
                    ) : result.image_url ? (
                      <img src={result.image_url} alt="Analyzed thumbnail" />
                    ) : (
                      <div className="compact-thumbnail-placeholder">
                        No thumbnail selected
                      </div>
                    )}
                  </div>
                </section>

                <section className="compact-summary-card">
                  <div className="compact-section-head">
                    <h2>Summary</h2>
                    <p>Backend-generated thumbnail analysis result.</p>
                  </div>

                  <div className={`compact-score-box ${getScoreClass()}`}>
                    <span>Truth Score</span>
                    <strong>{result.truth_score}/100</strong>
                    <p>{result.category}</p>
                  </div>

                  <div className="compact-info-list">
                    <div className="compact-info-row">
                      <span>Extracted Text</span>
                      <strong>
                        {result.extracted_text || "No extracted text found."}
                      </strong>
                    </div>

                    <div className="compact-info-row">
                      <span>Category</span>
                      <strong>{result.category || "No category available."}</strong>
                    </div>

                    <div className="compact-info-row">
                      <span>OCR Confidence</span>
                      <strong>{getConfidenceText()}</strong>
                    </div>

                    <div className="compact-info-row">
                      <span>Reason</span>
                      <strong>{result.reason || "No explanation available."}</strong>
                    </div>
                  </div>
                </section>
              </div>

              <section className="compact-metadata-card">
                <div className="compact-section-head">
                  <h2>Compared Metadata</h2>
                  <p>Title and description used for this result.</p>
                </div>

                <div className="compact-metadata-list">
                  <div className="compact-metadata-row">
                    <label>Video Title</label>
                    <div className="compact-metadata-value">
                      {result.title || "No title provided."}
                    </div>
                  </div>

                  <div className="compact-metadata-row">
                    <label>Video Description</label>
                    <div className="compact-metadata-value compact-description-value">
                      {result.description || "No description provided."}
                    </div>
                  </div>
                </div>
              </section>

              <section className="compact-metadata-card">
                <div className="compact-section-head">
                  <h2>Detection Details</h2>
                  <p>Keywords and indicators identified during analysis.</p>
                </div>

                <div className="compact-metadata-list">
                  <div className="compact-metadata-row">
                    <label>Matched Words</label>
                    <div className="compact-metadata-value">
                      {formatList(result.matched_words)}
                    </div>
                  </div>

                  <div className="compact-metadata-row">
                    <label>Mismatch Words</label>
                    <div className="compact-metadata-value">
                      {formatList(result.mismatch_words)}
                    </div>
                  </div>

                  <div className="compact-metadata-row">
                    <label>Exaggerated Words</label>
                    <div className="compact-metadata-value">
                      {formatList(result.exaggerated_words)}
                    </div>
                  </div>

                  <div className="compact-metadata-row">
                    <label>Clickbait Phrases</label>
                    <div className="compact-metadata-value">
                      {formatList(result.clickbait_phrases)}
                    </div>
                  </div>
                </div>
              </section>
            </>
          ) : (
            <section className="compact-metadata-card">
              <div className="compact-section-head">
                <h2>No Result Found</h2>
                <p>Please run an analysis first from the dashboard page.</p>
              </div>

              <Link
                to="/dashboard"
                className="dashboard-secondary-btn results-link-btn"
              >
                Go to Analyzer
              </Link>
            </section>
          )}
        </main>
      </div>
    </section>
  );
}

export default ResultsPage;