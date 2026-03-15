import { useEffect } from "react";
import AppRoutes from "./routes/AppRoutes";

function App() {
  useEffect(() => {
    const selectors = [
      ".feature-card",
      ".step-card",
      ".band-card",
      ".dashboard-stat-card",
      ".dashboard-panel",
      ".sample-result-card",
      ".history-card",
      ".profile-strip",
      ".profile-clean-section",
      ".profile-summary-panel",
      ".compact-preview-card",
      ".compact-summary-card",
      ".compact-metadata-card",
      ".results-score-hero",
      ".results-strip-card",
      ".metadata-card",
    ];

    const setupReveal = () => {
      const elements = document.querySelectorAll(selectors.join(","));

      elements.forEach((el, index) => {
        el.classList.add("scroll-reveal");
        el.style.transitionDelay = `${Math.min((index % 4) * 80, 240)}ms`;
      });

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("scroll-reveal-show");
            } else {
              entry.target.classList.remove("scroll-reveal-show");
            }
          });
        },
        {
          threshold: 0.18,
          rootMargin: "0px 0px -30px 0px",
        }
      );

      elements.forEach((el) => observer.observe(el));

      return observer;
    };

    const observer = setupReveal();

    return () => observer.disconnect();
  }, []);

  return <AppRoutes />;
}

export default App;