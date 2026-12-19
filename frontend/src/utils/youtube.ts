const VIDEO_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts a valid 11-character YouTube video ID from standard watch and youtu.be URLs.
 * Returns null if the URL is invalid or not a supported YouTube video URL.
 */
export function extractYouTubeVideoId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");
  let videoId = "";

  if (hostname === "youtu.be") {
    videoId = parsed.pathname.slice(1).split("/")[0] ?? "";
  } else if (hostname === "youtube.com" || hostname === "m.youtube.com") {
    videoId = parsed.searchParams.get("v") ?? "";
  } else {
    return null;
  }

  return VIDEO_ID_REGEX.test(videoId) ? videoId : null;
}

export function isValidYouTubeUrl(rawUrl: string): boolean {
  return extractYouTubeVideoId(rawUrl) !== null;
}

export function getYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
}
