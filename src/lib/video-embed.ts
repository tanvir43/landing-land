/**
 * Turn a pasted YouTube or Vimeo URL into a safe iframe src, or null if unsupported.
 */

function parseUrl(raw: string): URL | null {
  const s = raw.trim();
  if (!s) return null;
  try {
    return new URL(s);
  } catch {
    try {
      return new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    } catch {
      return null;
    }
  }
}

function youtubeStartSeconds(search: string): number | undefined {
  const params = new URLSearchParams(search);
  const start = params.get("start");
  if (start && /^\d+$/.test(start)) return Number(start);
  const t = params.get("t");
  if (!t) return undefined;
  if (/^\d+$/.test(t)) return Number(t);
  const h = t.match(/(\d+)h/)?.[1];
  const min = t.match(/(\d+)m/)?.[1];
  const sec = t.match(/(\d+)s/)?.[1];
  let out = 0;
  if (h) out += Number(h) * 3600;
  if (min) out += Number(min) * 60;
  if (sec) out += Number(sec);
  return out > 0 ? out : undefined;
}

function youtubeEmbedFromId(videoId: string, search: string): string {
  const start = youtubeStartSeconds(search);
  const q = start != null ? `?start=${start}` : "";
  return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}${q}`;
}

/** Extract YouTube video id and optional query for ?t= / start= */
function parseYouTube(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "");
  if (host === "youtu.be") {
    const id = url.pathname.replace(/^\//, "").split("/")[0];
    if (!/^[\w-]{11}$/.test(id)) return null;
    return youtubeEmbedFromId(id, url.search);
  }
  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    const path = url.pathname;
    if (path === "/watch") {
      const id = url.searchParams.get("v");
      if (!id || !/^[\w-]{11}$/.test(id)) return null;
      return youtubeEmbedFromId(id, url.search);
    }
    const embed = path.match(/^\/embed\/([\w-]{11})/);
    if (embed) return youtubeEmbedFromId(embed[1], url.search);
    const shorts = path.match(/^\/shorts\/([\w-]{11})/);
    if (shorts) return youtubeEmbedFromId(shorts[1], url.search);
  }
  return null;
}

function parseVimeo(url: URL): string | null {
  const host = url.hostname.replace(/^www\./, "");
  if (host !== "vimeo.com" && host !== "player.vimeo.com") return null;
  const path = url.pathname;
  const fromPlayer = path.match(/^\/video\/(\d+)/);
  if (fromPlayer) return `https://player.vimeo.com/video/${fromPlayer[1]}`;
  const fromWatch = path.match(/^\/(\d+)(?:$|\/)/);
  if (fromWatch) return `https://player.vimeo.com/video/${fromWatch[1]}`;
  const channels = path.match(/\/channels\/[^/]+\/(\d+)/);
  if (channels) return `https://player.vimeo.com/video/${channels[1]}`;
  const groups = path.match(/\/groups\/[^/]+\/videos\/(\d+)/);
  if (groups) return `https://player.vimeo.com/video/${groups[1]}`;
  return null;
}

export function toVideoEmbedSrc(raw: string | undefined | null): string | null {
  const url = parseUrl(raw ?? "");
  if (!url) return null;
  return parseYouTube(url) ?? parseVimeo(url);
}
