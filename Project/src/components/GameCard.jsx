import React from 'react';
import { useState } from 'react';
export default function GameCard({ game, onOpen }) {
  const [imageFailed, setImageFailed] = useState(false);
  const genreText = game.genres?.slice(0, 2).map((genre) => genre.name).join(' · ') || 'Video game';
  const released = game.released ? game.released.slice(0, 4) : 'TBA';
  const rating = typeof game.rating === 'number' && game.rating > 0
    ? game.rating.toFixed(1)
    : 'N/A';
  return (
    <button className="game-card" type="button" onClick={() => onOpen(game)} aria-label={`View details for ${game.name}`}>
      <div className="game-image-wrap">
        {game.background_image && !imageFailed ? (
          <img
            className="game-image"
            src={game.background_image}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="game-image game-placeholder" aria-hidden="true">🎮</div>
        )}
        <span className="rating-pill" aria-label={`Rating ${rating} out of 5`}>
          <span aria-hidden="true">★</span> {rating}
        </span>
      </div>
      <div className="game-info">
        <span className="game-kind">{genreText}</span>
        <h3>{game.name}</h3>
        <div className="game-meta"><span>{released}</span><span className="view-link">View details <span aria-hidden="true">↗</span></span></div>
      </div>
    </button>
  );
}
