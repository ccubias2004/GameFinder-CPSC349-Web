import React from 'react';
import { useCallback, useEffect, useState } from 'react';
import { getFilters, getGames, getGameDetails } from './api.js';
import GameCard from './components/GameCard.jsx';
import GameModal from './components/GameModal.jsx';
const BUILT_IN_API_KEY = (import.meta.env.VITE_RAWG_API_KEY || '').trim();
const VALID_BUILT_IN_KEY = BUILT_IN_API_KEY && BUILT_IN_API_KEY !== 'YOUR_RAWG_API_KEY';
function SearchIcon() {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7"/><path d="m16 16 5 5"/></svg>;
}
export default function App() {
  const [temporaryKey, setTemporaryKey] = useState(() => sessionStorage.getItem('gamefinder_rawg_key') || '');
  const apiKey = VALID_BUILT_IN_KEY ? BUILT_IN_API_KEY : temporaryKey;
  const [keyInput, setKeyInput] = useState('');
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [platform, setPlatform] = useState('');
  const [ordering, setOrdering] = useState('-added');
  const [genres, setGenres] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [games, setGames] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [selectedGame, setSelectedGame] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const closeModal = useCallback(() => setSelectedGame(null), []);
  useEffect(() => {
    if (!apiKey) return;
    const controller = new AbortController();
    getFilters(apiKey, controller.signal)
      .then((data) => {
        setGenres(data.genres);
        setPlatforms(data.platforms);
      })
      .catch((err) => { if (err.name !== 'AbortError') console.warn('Unable to load filters:', err.message); });
    return () => controller.abort();
  }, [apiKey]);
  useEffect(() => {
    if (!apiKey) return;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    getGames({ apiKey, query: search, genre, platform, ordering, page, signal: controller.signal })
      .then((data) => {
        setGames((current) => {
          if (page === 1) return data.results || [];
          const existing = new Set(current.map((game) => game.id));
          return [...current, ...(data.results || []).filter((game) => !existing.has(game.id))];
        });
        setHasMore(Boolean(data.next));
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message);
          if (page === 1) setGames([]);
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [apiKey, search, genre, platform, ordering, page, retryCount]);
  useEffect(() => {
    if (!selectedGame || !apiKey) return;
    const controller = new AbortController();
    setDetails(null);
    setDetailError('');
    setDetailLoading(true);
    getGameDetails(selectedGame.id, apiKey, controller.signal)
      .then(setDetails)
      .catch((err) => { if (err.name !== 'AbortError') setDetailError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setDetailLoading(false); });
    return () => controller.abort();
  }, [selectedGame, apiKey]);
  function submitSearch(event) {
    event.preventDefault();
    setGames([]);
    setPage(1);
    setSearch(input.trim());
  }
  function updateFilter(setter, value) {
    setGames([]);
    setPage(1);
    setter(value);
  }
  function resetFilters() {
    setInput('');
    setGames([]);
    setSearch('');
    setGenre('');
    setPlatform('');
    setOrdering('-added');
    setPage(1);
  }
  function saveTemporaryKey(event) {
    event.preventDefault();
    const key = keyInput.trim();
    if (!key) return;
    sessionStorage.setItem('gamefinder_rawg_key', key);
    setTemporaryKey(key);
    setKeyInput('');
    setGames([]);
    setPage(1);
  }
  function changeKey() {
    sessionStorage.removeItem('gamefinder_rawg_key');
    setTemporaryKey('');
    setGames([]);
    setError('');
  }
  return (
    <div className="site-shell">
      <header className="topbar">
        <div className="content-container topbar-inner">
          <a className="brand" href="#home" onClick={resetFilters} aria-label="GameFinder home">
            <span className="brand-mark" aria-hidden="true">V</span>
            <span className="brand-identity"><strong>VAIN</strong><small>GAMEFINDER <span>//</span> EDITION</small></span>
          </a>
          <nav className="topnav" aria-label="Main navigation">
            <a href="#discover">Discover Games</a>
            <a href="https://rawg.io/apidocs" target="_blank" rel="noopener noreferrer">About the API ↗</a>
          </nav>
        </div>
      </header>
      <main id="home">
        <section className="hero">
          <div className="hero-glow hero-glow-one" /><div className="hero-glow hero-glow-two" />
          <div className="content-container hero-content">
            <span className="hero-kicker"><span className="kicker-dot"/> VAINVERSE <span className="kicker-separator">//</span> GAME DISCOVERY</span>
            <h1>Discover a new <span> journey.</span></h1>
            <p>You have landed into the Vainverse. Discover new and old games alike, and maybe a new title to try tonight!</p>
            <form className="search-form" onSubmit={submitSearch} role="search">
              <SearchIcon />
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Search games, worlds, legends..." aria-label="Search for a game" />
              <button type="submit">Search <span aria-hidden="true">↗</span></button>
            </form>
            <div className="hero-footnote"><span aria-hidden="true">◆</span> Real game data powered by <a href="https://rawg.io/" target="_blank" rel="noopener noreferrer">RAWG.io</a></div>
            <div className="hero-emblem" aria-hidden="true">
              <div className="emblem-orbit orbit-one" />
              <div className="emblem-orbit orbit-two" />
              <div className="emblem-orbit orbit-three" />
              <div className="emblem-core">V</div>
              <div className="emblem-signature">V A I N</div>
            </div>
          </div>
        </section>
        <section id="discover" className="content-container discover-section">
          <div className="section-heading">
            <div><span className="eyebrow">VAINVERSE <span className="eyebrow-divider">/</span> THE VAULT</span><h2>{search ? `Search results for “${search}”` : 'Explore the archive'}</h2><p>Every legend starts somewhere. Find yours.</p></div>
            {!VALID_BUILT_IN_KEY && temporaryKey && <button type="button" className="text-action" onClick={changeKey}>Change API key</button>}
          </div>
          {!apiKey ? (
            <div className="setup-panel">
              <div className="setup-icon" aria-hidden="true">🔑</div>
              <h3>Connect the RAWG API to get started</h3>
              <p>GameFinder — Vain Edition needs a free RAWG API key to display real game results. For local testing, you can enter it below, or add it to your <code>.env</code> file.</p>
              <form className="key-form" onSubmit={saveTemporaryKey}>
                <input value={keyInput} onChange={(event) => setKeyInput(event.target.value)} placeholder="Paste your RAWG API key" aria-label="RAWG API key" type="password" required />
                <button type="submit">Load games</button>
              </form>
              <span className="key-note">Temporary keys are kept in this browser tab. <a href="https://rawg.io/apidocs" target="_blank" rel="noopener noreferrer">Get a free key ↗</a></span>
            </div>
          ) : (
            <>
              <div className="filter-bar">
                <label>Genre<select value={genre} onChange={(event) => updateFilter(setGenre, event.target.value)}><option value="">All genres</option>{genres.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
                <label>Platform<select value={platform} onChange={(event) => updateFilter(setPlatform, event.target.value)}><option value="">All platforms</option>{platforms.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
                <label>Sort by<select value={ordering} onChange={(event) => updateFilter(setOrdering, event.target.value)} disabled={Boolean(search)} title={search ? 'Search results are ordered by relevance' : undefined}><option value="-added">Popular</option><option value="-rating">Highest rated</option><option value="-released">Newest releases</option></select></label>
                {(search || genre || platform || ordering !== '-added') && <button className="clear-filters" type="button" onClick={resetFilters}>Clear filters ✕</button>}
              </div>
              {error && <div className="error-box" role="alert"><strong>Couldn't load games</strong><p>{error}</p><button type="button" onClick={() => { setGames([]); setPage(1); setRetryCount((count) => count + 1); }}>Retry</button></div>}
              <div className="results-meta"><span>{loading && page === 1 ? 'Loading games…' : `${games.length} game${games.length === 1 ? '' : 's'} shown`}</span>{search && <span>Matching “{search}”</span>}</div>
              <div className="game-grid">
                {games.map((game) => <GameCard key={game.id} game={game} onOpen={setSelectedGame} />)}
              </div>
              {loading && <div className="loading-indicator" role="status"><span className="spinner"/> Loading games…</div>}
              {!loading && !error && games.length === 0 && <div className="empty-state"><span aria-hidden="true">🕹️</span><h3>No games found</h3><p>Try another search or remove a filter.</p><button onClick={resetFilters} type="button">Show all games</button></div>}
              {!loading && hasMore && !error && games.length > 0 && <div className="load-wrap"><button className="load-more" type="button" onClick={() => setPage((value) => value + 1)}>Load more games ↓</button></div>}
            </>
          )}
        </section>
      </main>
      <footer className="site-footer"><div className="content-container footer-inner"><span><strong>VAIN // GAMEFINDER</strong> · A CPSC 349 React project</span><span>Game information and images from <a href="https://rawg.io/" target="_blank" rel="noopener noreferrer">RAWG.io ↗</a></span></div></footer>
      {selectedGame && <GameModal game={selectedGame} details={details} loading={detailLoading} error={detailError} onClose={closeModal} />}
    </div>
  );
}
