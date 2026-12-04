import React from 'react';
import { useEffect } from 'react';

export default function GameModal({ game, details, loading, error, onClose }) {
  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const visibleGame = details || game;
  const genres = visibleGame.genres?.map((item) => item.name).join(', ') || 'Not available';
  const platforms = visibleGame.platforms?.map((item) => item.platform?.name).filter(Boolean).join(', ') || 'Not available';
  const date = visibleGame.released || 'Not announced';
  const description = details?.description_raw || 'No description is available for this game.';

  return (
    <div className="modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="game-modal-title">
        <button type="button" className="close-modal" aria-label="Close game details" onClick={onClose}>✕</button>
        <div className="modal-banner">
          {visibleGame.background_image ? <img src={visibleGame.background_image} alt="" /> : <div className="modal-banner-placeholder">🎮</div>}
          <div className="modal-banner-shade" />
          <div className="modal-banner-title">
            <span className="eyebrow">GAME DETAILS</span>
            <h2 id="game-modal-title">{visibleGame.name}</h2>
          </div>
        </div>
        <div className="modal-body">
          {loading && <p className="notice">Loading additional details…</p>}
          {error && <p className="notice error-notice" role="alert">{error}</p>}
          <div className="detail-grid">
            <div><span className="detail-label">Released</span><strong>{date}</strong></div>
            <div><span className="detail-label">RAWG Rating</span><strong>{visibleGame.rating ? `${visibleGame.rating.toFixed(1)} / 5` : 'Not rated'}</strong></div>
            <div><span className="detail-label">Genres</span><strong>{genres}</strong></div>
            <div><span className="detail-label">Platforms</span><strong>{platforms}</strong></div>
          </div>
          <h3>About this game</h3>
          <p className="game-description">{loading ? 'Fetching description…' : description}</p>
          {visibleGame.website && <a className="external-link" href={visibleGame.website} target="_blank" rel="noopener noreferrer">Official website ↗</a>}
          {visibleGame.slug && <a className="rawg-link" href={`https://rawg.io/games/${encodeURIComponent(visibleGame.slug)}`} target="_blank" rel="noopener noreferrer">See this game on RAWG ↗</a>}
        </div>
      </section>
    </div>
  );
}
