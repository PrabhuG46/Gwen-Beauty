export default function AboutPage() {
  return (
    <div id="aboutPage">
      <div className="container" style={{ animation: 'fadeUp 1s ease' }}>
        <div style={{ maxWidth: '850px', margin: '6rem auto', textAlign: 'center' }}>
          <span className="hero-badge" style={{ color: 'var(--text-muted)', background: 'var(--bg-color)', border: '1px solid var(--border)', padding: '3px 12px', display: 'inline-block', borderRadius: '50px', fontSize: '0.68rem', letterSpacing: '3px', textTransform: 'uppercase' }}>Our Legacy</span>
          <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', marginBottom: '2rem', marginTop: '1rem' }}>Cultivating Radiance</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', lineHeight: 2, fontFamily: "'Playfair Display', serif", fontStyle: 'italic' }}>
            Welcome to Gwen Beauty Studio — Where luxury meets intentionality. We believe that true beauty
            shouldn't be complicated. Our curated collections focus on the purest ingredients and timeless
            designs.
          </p>

          <div style={{ marginTop: '5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '4rem', textAlign: 'left' }}>
            <div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--accent)', fontSize: '1.5rem' }}>The Mission</h3>
              <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                To redefine high-end skincare by making professional-grade, ethically sourced products accessible without the unnecessary markup.
              </p>
            </div>
            <div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--accent)', fontSize: '1.5rem' }}>Why Choose Us?</h3>
              <ul className="feature-list" style={{ marginTop: 0 }}>
                <li>100% Cruelty-Free &amp; Vegan</li>
                <li>Dermatologically Approved Formulas</li>
                <li>Sustainable &amp; Recyclable Packaging</li>
                <li>Bespoke Designer Collections</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
