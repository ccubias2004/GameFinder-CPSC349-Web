import { isClassroomSafeGame } from './contentFilter.js';
const API_ROOT = 'https://api.rawg.io/api';
export async function rawgRequest(path, params, apiKey, signal) {
  const url = new URL(`${API_ROOT}${path}`);
  url.searchParams.set('key', apiKey);
  Object.entries(params || {}).forEach(([name, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(name, String(value));
    }
  });
  let response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Unable to connect to RAWG. Check your internet connection or your browser console for a CORS error.');
  }
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('RAWG rejected the API key. Check that it is correct and active.');
    }
    if (response.status === 429) {
      throw new Error('RAWG rate limit reached. Please try again later.');
    }
    throw new Error(`RAWG request failed (HTTP ${response.status}).`);
  }
  return response.json();
}
export async function getFilters(apiKey, signal) {
  const [genres, platforms] = await Promise.all([
    rawgRequest('/genres', { page_size: 30 }, apiKey, signal),
    rawgRequest('/platforms/lists/parents', {}, apiKey, signal),
  ]);
  return {
    genres: genres.results || [],
    platforms: platforms.results || [],
  };
}
export async function getGames({
  apiKey,
  query,
  genre,
  platform,
  ordering,
  page,
  signal
}) {
  const data = await rawgRequest('/games', {
    page_size: 32,
    page,
    search: query,
    genres: genre,
    parent_platforms: platform,
    ordering: query ? undefined : ordering,
  }, apiKey, signal);

  return {
    ...data,
    results: (data.results || []).filter(isClassroomSafeGame)
  };
}
export function getGameDetails(id, apiKey, signal) {
  return rawgRequest(`/games/${id}`, {}, apiKey, signal);
}
