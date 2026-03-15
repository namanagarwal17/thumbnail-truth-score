import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

function Navbar() {
  return (
    <header className="site-header">
      <div className="container">
        <div className="header-shell">
          <nav className="navbar">
            <Link to="/" className="brand">
              <div className="brand-logo">T</div>

              <div className="brand-info">
                <h2>Thumbnail Truth Score</h2>
                <p>AI Thumbnail Authenticity Checker</p>
              </div>
            </Link>

            <div className="nav-menu">
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#score-bands">Truth Score</a>
              <Link to="/dashboard">Analyzer</Link>
            </div>

            <div className="nav-right">
              <ThemeToggle />

              <Link to="/login" className="nav-btn nav-btn-light">
                Login
              </Link>

              <Link to="/dashboard" className="nav-btn nav-btn-primary">
                Try Now
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Navbar;