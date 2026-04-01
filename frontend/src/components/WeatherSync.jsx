// WeatherSync.jsx — Feature 11
import { useState, useEffect } from 'react';
import { API_URL } from '../config';
import { IconCloud, IconSun, IconDrop, IconLeaf, IconBubbles, IconLotion, IconPin, IconLightbulb } from './Icons';

const CONDITION_ICONS = {
  'sun protection': <IconSun size={22} />,
  acne: <IconDrop size={22} />,
  dryness: <IconLeaf size={22} />,
  brightening: <IconBubbles size={22} />,
  hydration: <IconDrop size={22} />,
};

export default function WeatherSync() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [fetched, setFetched] = useState(false);

  async function fetchByCity() {
    if (!city.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/recommendations/weather?city=${encodeURIComponent(city)}`);
      if (res.ok) { setData(await res.json()); setFetched(true); }
    } catch {}
    setLoading(false);
  }

  function fetchByLocation() {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(async pos => {
      try {
        const { latitude: lat, longitude: lon } = pos.coords;
        const res = await fetch(`${API_URL}/recommendations/weather?lat=${lat}&lon=${lon}`);
        if (res.ok) { setData(await res.json()); setFetched(true); }
      } catch {}
      setGeoLoading(false);
    }, () => setGeoLoading(false));
  }

  return (
    <div style={{ background: 'linear-gradient(135deg, #FDF8FE 0%, #F6EFF6 100%)', borderRadius: '16px', padding: '1.5rem', border: '1px solid var(--border)', marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h4 style={{ margin: '0 0 4px', fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconCloud size={20} color="var(--accent)" /> Weather-Smart Skincare
          </h4>
          <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>Get recommendations based on today's weather</p>
        </div>
        <button onClick={fetchByLocation} disabled={geoLoading} style={{ padding: '7px 14px', border: '1px solid var(--border)', background: '#fff', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <IconPin size={13} /> {geoLoading ? 'Detecting...' : 'Use My Location'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.2rem' }}>
        <input value={city} onChange={e => setCity(e.target.value)} placeholder="Or enter city: Mumbai, Delhi..." onKeyDown={e => e.key === 'Enter' && fetchByCity()} style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.85rem', background: '#fff' }} />
        <button onClick={fetchByCity} disabled={loading} style={{ padding: '8px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.82rem' }}>
          {loading ? '...' : 'Search'}
        </button>
      </div>

      {fetched && data && (
        <>
          {/* Weather Card */}
          <div style={{ background: 'rgba(255,255,255,0.7)', borderRadius: '12px', padding: '1rem', marginBottom: '1rem', backdropFilter: 'blur(10px)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <div style={{ fontSize: '1.4rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {CONDITION_ICONS[data.concern] || <IconCloud size={20} />} {data.weather ? `${data.weather.city} — ${Math.round(data.weather.temp)}°C` : 'Your Location'}
                </div>
                {data.weather && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{data.weather.condition} • Humidity {data.weather.humidity}%</div>}
              </div>
              <div style={{ background: 'var(--accent)', color: '#fff', padding: '6px 14px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 600, textTransform: 'capitalize' }}>
                {data.concern} focus
              </div>
            </div>
            <p style={{ margin: '0.75rem 0 0', fontSize: '0.82rem', color: '#555', fontStyle: 'italic', display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
              <IconLightbulb size={14} color="var(--accent)" style={{ marginTop: '2px', flexShrink: 0 }} /> {data.tip}
            </p>
          </div>

          {/* Recommended Products */}
          {data.recommendations?.length > 0 && (
            <div>
              <p style={{ fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', margin: '0 0 0.75rem' }}>Recommended For Today</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.6rem' }}>
                {data.recommendations.map(p => (
                  <div key={p._id} style={{ background: '#fff', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.8)', cursor: 'pointer' }}>
                    <div style={{ height: '80px', background: '#F2EAF3', overflow: 'hidden' }}>
                      {p.images?.[0] ? <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><IconLotion size={28} color="var(--border)" /></div>}
                    </div>
                    <div style={{ padding: '0.5rem' }}>
                      <p style={{ margin: 0, fontSize: '0.73rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                      <p style={{ margin: '2px 0 0', fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 700 }}>₹{p.price}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {!fetched && !geoLoading && (
        <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Enter your city or allow location access to get personalized weather-based skincare tips.
        </div>
      )}
    </div>
  );
}
