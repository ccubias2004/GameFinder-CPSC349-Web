const ALLOWED_ESRB_SLUGS = new Set([
  'early-childhood',
  'everyone',
  'everyone-10-plus',
  'teen',
]);
export const BLOCKED_GAME_IDS = new Set([]);
const EXPLICIT_CONTENT_WORDS = /(?:^|[^a-z0-9])(?:porn(?:ographic)?|hentai|nsfw|erotic|nudity|nude|sexual|sex|adult(?:s)?[ -]?only|uncensored|18\+)(?:$|[^a-z0-9])/i;
export function isClassroomSafeGame(game) {
  if (!game || BLOCKED_GAME_IDS.has(game.id)) return false;
  const rating = String(game.esrb_rating?.slug || '').toLowerCase();
  if (rating === 'adults-only') return false;
  const titleAndTags = [
    game.name || '',
    game.slug || '',
    ...(Array.isArray(game.tags)
      ? game.tags.flatMap((tag) => [tag?.name || '', tag?.slug || ''])
      : []),
  ].join(' ');
  return !EXPLICIT_CONTENT_WORDS.test(titleAndTags);
}
