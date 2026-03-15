import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../components/common/ThemeToggle";
import { analyzeThumbnail, getDashboardStats } from "../services/api";

function DashboardPage() {
  const navigate = useNavigate();

  const [userName, setUserName] = useState("User");
  const [userId, setUserId] = useState(null);

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);
  const [fileName, setFileName] = useState("No image selected");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [stats, setStats] = useState({
    total_analyses: 0,
    average_truth_score: 0,
    honest_cases: 0,
    misleading_cases: 0,
    latest_category: "No Data",
    latest_score: 0,
    latest_title: "No analysis yet",
  });

  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const isAuth = localStorage.getItem("tts-auth");
    const storedUserId = localStorage.getItem("tts-user-id");
    const storedUserName = localStorage.getItem("tts-user-name");

    if (!isAuth) {
      navigate("/login");
      return;
    }

    setUserName(storedUserName || "User");
    setUserId(storedUserId || null);

    const loadStats = async () => {
      try {
        setStatsLoading(true);

        if (!storedUserId) {
          setStatsLoading(false);
          return;
        }

        const data = await getDashboardStats(storedUserId);
        setStats(data);
      } catch (err) {
        console.error("Dashboard stats load failed:", err.message);
      } finally {
        setStatsLoading(false);
      }
    };

    loadStats();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setThumbnailFile(file);
      setThumbnailPreview(imageUrl);
      setFileName(file.name);
    }
  };

  const handleAnalyze = async () => {
    setError("");

    if (!userId) {
      setError("User not found. Please login again.");
      return;
    }

    if (!thumbnailFile) {
      setError("Please upload a thumbnail image.");
      return;
    }

    if (!title.trim()) {
      setError("Please enter a video title.");
      return;
    }

    if (!description.trim()) {
      setError("Please enter a video description.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("user_id", userId);
      formData.append("thumbnail", thumbnailFile);
      formData.append("title", title);
      formData.append("description", description);

      const data = await analyzeThumbnail(formData);

      const finalResult = {
        ...data,
        title,
        description,
        thumbnailPreview: data.image_url || thumbnailPreview,
      };

      localStorage.setItem("tts-last-result", JSON.stringify(finalResult));

      const updatedStats = await getDashboardStats(userId);
      setStats(updatedStats);

      navigate("/dashboard/results");
    } catch (err) {
      setError(err.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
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
                <p>Analyzer Workspace</p>
              </div>
            </Link>

            <nav className="dashboard-nav">
              <a href="#overview" className="dashboard-nav-item active">
                Overview
              </a>

              <a href="#analyzer" className="dashboard-nav-item">
                Analyzer
              </a>

              <Link to="/dashboard/results" className="dashboard-nav-item">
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
            <div className="sidebar-avatar">{userName.charAt(0)}</div>
            <div>
              <h4>{userName}</h4>
              <p>Active User</p>
            </div>
          </div>
        </aside>

        <main className="dashboard-main">
          <div className="dashboard-topbar" id="overview">
            <div>
              <h1>Thumbnail Analyzer</h1>
              <p>
                Upload a YouTube thumbnail, compare its text with title and description,
                and generate a Truth Score.
              </p>
            </div>

            <div className="dashboard-topbar-right">
              <ThemeToggle />

              <button
                className="dashboard-secondary-btn"
                onClick={() => navigate("/dashboard/results")}
              >
                View Results
              </button>

              <button
                className="dashboard-logout-top"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>

          <div className="dashboard-stats-grid">
            <div className="dashboard-stat-card">
              <span>Total Analyses</span>
              <strong>{statsLoading ? "..." : stats.total_analyses}</strong>
            </div>

            <div className="dashboard-stat-card">
              <span>Average Truth Score</span>
              <strong>{statsLoading ? "..." : stats.average_truth_score}</strong>
            </div>

            <div className="dashboard-stat-card">
              <span>Honest Cases</span>
              <strong>{statsLoading ? "..." : stats.honest_cases}</strong>
            </div>

            <div className="dashboard-stat-card">
              <span>Misleading Cases</span>
              <strong>{statsLoading ? "..." : stats.misleading_cases}</strong>
            </div>
          </div>

          <div className="dashboard-content-grid">
            <section className="dashboard-panel" id="analyzer">
              <div className="panel-header">
                <h2>Run Analysis</h2>
                <p>Fill in the details below to start a new analysis.</p>
              </div>

              <div className="custom-upload-block">
                <label className="dashboard-form-label">
                  Upload Thumbnail
                </label>

                <div className="custom-file-upload">
                  <input
                    id="thumbnail-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />

                  <label htmlFor="thumbnail-upload" className="custom-file-btn">
                    Choose Image
                  </label>

                  <span className="custom-file-name">{fileName}</span>
                </div>
              </div>

              <div className="dashboard-form-group">
                <label>Video Title</label>

                <input
                  type="text"
                  placeholder="Enter YouTube video title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="dashboard-form-group">
                <label>Video Description</label>

                <textarea
                  rows="5"
                  placeholder="Enter YouTube video description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>

              {error && <p className="auth-error-text">{error}</p>}

              <button
                className="analyze-btn"
                onClick={handleAnalyze}
                disabled={loading}
              >
                {loading ? "Analyzing..." : "Analyze Thumbnail"}
              </button>
            </section>

            <section className="dashboard-panel preview-panel">
              <div className="panel-header">
                <h2>Live Preview</h2>
                <p>Preview how the uploaded thumbnail will appear.</p>
              </div>

              <div className="dashboard-thumbnail-preview">
                {thumbnailPreview ? (
                  <img
                    src={thumbnailPreview}
                    alt="Thumbnail preview"
                  />
                ) : (
                  <div className="dashboard-thumbnail-placeholder">
                    No thumbnail selected
                  </div>
                )}
              </div>

              <div className="dashboard-preview-meta">
                <div>
                  <span>Title</span>
                  <p>{title || "Video title will appear here."}</p>
                </div>

                <div>
                  <span>Description</span>
                  <p>{description || "Video description will appear here."}</p>
                </div>

                <div>
                  <span>Latest Category</span>
                  <p>{statsLoading ? "Loading..." : stats.latest_category}</p>
                </div>

                <div>
                  <span>Latest Score</span>
                  <p>{statsLoading ? "Loading..." : `${stats.latest_score}/100`}</p>
                </div>

                <div>
                  <span>Latest Analysis Title</span>
                  <p>{statsLoading ? "Loading..." : stats.latest_title}</p>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </section>
  );
}

export default DashboardPage;