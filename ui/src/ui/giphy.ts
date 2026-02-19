/**
 * Giphy integration for the Control UI chat.
 * Intercepts /giphy <query> and /gif <query> commands,
 * searches Giphy, and returns a markdown image.
 */

// Giphy public beta key (rate-limited but free for dev use)
const GIPHY_API_KEY = "dc6zaTOxFJmzC";
const GIPHY_SEARCH_URL = "https://api.giphy.com/v1/gifs/search";
const GIPHY_RANDOM_URL = "https://api.giphy.com/v1/gifs/random";

export function isGiphyCommand(text: string): boolean {
  const trimmed = text.trim().toLowerCase();
  return trimmed.startsWith("/giphy ") || trimmed.startsWith("/gif ");
}

export function extractGiphyQuery(text: string): string {
  const trimmed = text.trim();
  const spaceIndex = trimmed.indexOf(" ");
  if (spaceIndex === -1) {
    return "";
  }
  return trimmed.slice(spaceIndex + 1).trim();
}

export async function searchGiphy(query: string): Promise<string | null> {
  try {
    if (!query) {
      // Random GIF if no query
      const res = await fetch(`${GIPHY_RANDOM_URL}?api_key=${GIPHY_API_KEY}&rating=pg-13`);
      if (!res.ok) {
        return null;
      }
      const data = await res.json();
      return data?.data?.images?.downsized_medium?.url ?? data?.data?.images?.original?.url ?? null;
    }

    const res = await fetch(
      `${GIPHY_SEARCH_URL}?api_key=${GIPHY_API_KEY}&q=${encodeURIComponent(query)}&limit=5&rating=pg-13`,
    );
    if (!res.ok) {
      return null;
    }
    const data = await res.json();
    const results = data?.data;
    if (!results?.length) {
      return null;
    }

    // Pick a random one from top 5 for variety
    const pick = results[Math.floor(Math.random() * results.length)];
    return pick?.images?.downsized_medium?.url ?? pick?.images?.original?.url ?? null;
  } catch {
    return null;
  }
}

/**
 * Converts a giphy command into a markdown message with the GIF.
 * Returns null if the search fails.
 */
export async function resolveGiphyCommand(text: string): Promise<string | null> {
  const query = extractGiphyQuery(text);
  const gifUrl = await searchGiphy(query);
  if (!gifUrl) {
    return null;
  }
  // Send as markdown image with query as alt text
  const label = query || "random gif";
  return `![${label}](${gifUrl})`;
}
