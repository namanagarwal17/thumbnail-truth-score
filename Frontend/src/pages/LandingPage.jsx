import { Link } from "react-router-dom";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

function LandingPage() {
  return (
    <>
      <Navbar />

      <main>
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-left">
              <div className="hero-tag">
                Thumbnail Analysis • OCR • Truth Score
              </div>

              <h1 className="hero-heading">
                Detect misleading YouTube thumbnails with clarity.
              </h1>

              <p className="hero-description">
                Compare thumbnail text with the video title and description to
                generate a Truth Score that highlights mismatch, exaggeration,
                and possible clickbait.
              </p>

              <div className="hero-actions">
                <Link to="/dashboard" className="primary-btn">
                  Start Analysis
                </Link>

                <a href="#features" className="secondary-btn">
                  Explore Features
                </a>
              </div>

              <div className="hero-stats">
                <div className="info-card">
                  <h3>OCR Extraction</h3>
                  <p>Reads text from thumbnail images.</p>
                </div>

                <div className="info-card">
                  <h3>Truth Score</h3>
                  <p>Returns a clean 0–100 honesty score.</p>
                </div>

                <div className="info-card">
                  <h3>Clear Reasoning</h3>
                  <p>Shows why the thumbnail may be misleading.</p>
                </div>
              </div>
            </div>

            <div className="hero-right">
              <div className="preview-card">
                <div className="preview-window-bar">
                  <span className="dot red"></span>
                  <span className="dot yellow"></span>
                  <span className="dot green"></span>
                </div>

                <div className="thumbnail-preview-box">
                  <img
                    src="/src/assets/images/Thumbnail Truth Score.jpg"
                    alt="Thumbnail preview"
                    className="thumbnail-preview-image"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />

                  <div className="thumbnail-preview-fallback">
                    
                  </div>

                  <div className="thumbnail-overlay">
                    <div className="thumbnail-label">Thumbnail Preview</div>
                    <div className="thumbnail-main-text">SHOCKING RESULT!</div>
                    <div className="thumbnail-subtext">
                      Metadata consistency check in progress
                    </div>
                  </div>
                </div>

                <div className="preview-content">
                  <div className="preview-row">
                    <span className="preview-label">Extracted Text</span>
                    <p className="preview-value">“SHOCKING RESULT!”</p>
                  </div>

                  <div className="result-grid">
                    <div className="result-card">
                      <span><h4>Truth Score</h4></span>
                      <strong><b>82</b></strong>
                    </div>

                    <div className="result-card">
                      <span><h4>Category</h4></span>
                      <strong>Slightly Misleading</strong>
                    </div>
                  </div>

                  <div className="reason-box">
                    Exaggerated wording detected with only partial support from
                    the video title and description.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="content-section">
          <div className="container">
            <h2 className="section-title">
              Built like a modern product, focused on one clear problem.
            </h2>

            <p className="section-subtitle">
              The platform checks whether thumbnail messaging honestly matches
              video context using OCR extraction and metadata comparison.
            </p>

            <div className="feature-grid">
              <div className="feature-card">
                <div className="card-badge">01</div>
                <h3>Thumbnail OCR</h3>
                <p>Extract thumbnail text for comparison and scoring.</p>
              </div>

              <div className="feature-card">
                <div className="card-badge">02</div>
                <h3>Metadata Matching</h3>
                <p>Compare thumbnail claims with title and description.</p>
              </div>

              <div className="feature-card">
                <div className="card-badge">03</div>
                <h3>Truth Score</h3>
                <p>Generate a clear prototype score from 0 to 100.</p>
              </div>

              <div className="feature-card">
                <div className="card-badge">04</div>
                <h3>Readable Results</h3>
                <p>Show extracted text, label, and explanation clearly.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="content-section">
          <div className="container">
            <h2 className="section-title">How it works</h2>

            <p className="section-subtitle">
              A simple workflow with a realistic product experience.
            </p>

            <div className="steps-grid">
              <div className="step-card">
                <span>01</span>
                <h3>Upload thumbnail</h3>
                <p>Select the thumbnail image you want to analyze.</p>
              </div>

              <div className="step-card">
                <span>02</span>
                <h3>Add title</h3>
                <p>Enter the actual video title for comparison.</p>
              </div>

              <div className="step-card">
                <span>03</span>
                <h3>Add description</h3>
                <p>Provide the video description for more context.</p>
              </div>

              <div className="step-card">
                <span>04</span>
                <h3>View result</h3>
                <p>Get score, category, extracted text, and explanation.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="score-bands" className="content-section">
          <div className="container">
            <h2 className="section-title">Truth Score interpretation</h2>

            <p className="section-subtitle">
              Clear result bands make the prototype easy to understand during
              demo or judging.
            </p>

            <div className="bands-grid">
              <div className="band-card danger">
                <div className="band-image-wrap">
                  <img
                    src="/src/assets/images/drummrbeast.png"
                    alt="Highly Clickbait thumbnail"
                    className="band-image"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                  <div className="band-image-fallback"></div>
                </div>

                <div className="band-content">
                  <h3>0–39</h3>
                  <p>Highly Clickbait
                    Significant mismatch between thumbnail and content
                  </p>
                </div>
              </div>

              <div className="band-card warning">
                <div className="band-image-wrap">
                  <img
                    src="/src/assets/images/Dropshipping.png"
                    alt="Slightly Misleading thumbnail"
                    className="band-image"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                  <div className="band-image-fallback"></div>
                </div>

                <div className="band-content">
                  <h3>40–79</h3>
                  <p>Slightly Misleading
                    Some exaggeration but generally accurate
                  </p>
                </div>
              </div>

              <div className="band-card success">
                <div className="band-image-wrap">
                  <img
                    src="/src/assets/images/hero thumbnail.png"
                    alt="Honest thumbnail"
                    className="band-image"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                  <div className="band-image-fallback"></div>
                </div>

                <div className="band-content">
                  <h3>80–100</h3>
                  <p>Thumbnail accurately represents video 
content</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default LandingPage;