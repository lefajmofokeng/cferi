import "./ExploreFeature.css";

interface ExploreFeatureProps {
  id?: string;
}

export default function ExploreFeature({
  id = "explore-feature",
}: ExploreFeatureProps) {
  return (
    <section id={id} className="explore-feature-section">
      <div className="explore-feature-container">
        {/* Top Header */}
        <header className="explore-feature-header">
          <h2 className="explore-feature-title">Level Up® with a unified infrastructure solution designed for modern enterprises.</h2>
          
          {/*<p className="explore-feature-subtitle">
            Discover the latest product features from Maluti Cferi.
          </p>*/}
        </header>

        {/* Feature Image Card Container */}
        <div className="explore-feature-card">
          <img
            src="/images/cferi.jpg"
            alt="Feature preview showcase"
            className="explore-feature-card-img"
          />
        </div>

        {/* Bottom Feature Description & Action */}
        <div className="explore-feature-footer">
          <div className="explore-footer-text">
            <h3 className="explore-footer-title">
             What’s new in AI, creativity, and customer experience.
            </h3>
            <p className="explore-footer-caption">
              Get the intelligence and tools to win clients in Maluti AI searches.
            </p>
          </div>
          <a href="#learn-more" className="explore-footer-link">
            Learn more <span className="explore-footer-arrow">&gt;</span>
          </a>
        </div>
      </div>
    </section>
  );
}