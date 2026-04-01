export default function Footer() {
  return (
    <footer className="footer" style={{ backgroundColor: '#1a1a1a' }}>
      <div className="footer-content">
        <img src="/logo1.png" alt="Gwen Beauty" className="footer-logo" style={{ height: 'clamp(50px, 8vw, 85px)', width: 'auto', objectFit: 'contain', display: 'block', margin: '0 auto 1.5rem', maxWidth: '100%' }} />
        <div className="footer-credit">
          Designed by <a href="https://akprabhu46.co.in/?i=1" target="_blank" rel="noreferrer" style={{ color: '#ffffff' }}>Prabhu G</a>
        </div>
      </div>
    </footer>
  );
}
