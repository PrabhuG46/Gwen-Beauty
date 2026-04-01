export default function GlobalLoader({ active, text }) {
  return (
    <div className={`global-loader${active ? ' active' : ''}`} id="globalLoader">
      <div className="global-loader-spinner" />
      <div className="global-loader-text" id="globalLoaderText">{text || 'Loading...'}</div>
    </div>
  );
}
