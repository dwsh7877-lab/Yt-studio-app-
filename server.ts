import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_HOSTS = new Set([
  'yt3.ggpht.com',
  'yt3.googleusercontent.com',
  'i.ytimg.com',
  'i1.ytimg.com',
  'i2.ytimg.com',
  'i3.ytimg.com',
  'i4.ytimg.com',
  'i9.ytimg.com',
]);

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
]);

const YT_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  Cookie: 'CONSENT=YES+cb.20210328-17-p0.en+FX+417',
};

interface ImportedVideo {
  id: string;
  videoId: string;
  title: string;
  thumbnailUrl: string;
  format: 'short' | 'video';
  publishedLabel: string;
  publishedAtMs: number;
  views: string;
  viewsNum: number;
  likes: string;
  commentsCount: string;
  durationText: string;
}

interface ImportedChannelPayload {
  channel: {
    channelId: string;
    name: string;
    handle: string;
    subscribers: string;
    logoUrl: string;
    avatarText: string;
    sourceUrl: string;
  };
  analytics: {
    views: string;
    realtime48hViews: string;
  };
  videos: ImportedVideo[];
  importedCount: number;
}

function formatCompactCount(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return '0';
  if (num >= 1_000_000_000) {
    const val = num / 1_000_000_000;
    return `${val >= 10 ? Math.round(val) : val.toFixed(1).replace(/\.0$/, '')}B`;
  }
  if (num >= 1_000_000) {
    const val = num / 1_000_000;
    return `${val >= 10 ? Math.round(val) : val.toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (num >= 1_000) {
    const val = num / 1_000;
    return `${val >= 10 ? Math.round(val) : val.toFixed(1).replace(/\.0$/, '')}K`;
  }
  return String(Math.round(num));
}

function parseViewTextToNumber(text: string): number {
  if (!text) return 0;
  const cleaned = text
    .replace(/views?|watching|no views/gi, '')
    .replace(/,/g, '')
    .trim();
  if (!cleaned) return 0;
  const match = cleaned.match(/^([\d.]+)\s*([KMB])?$/i);
  if (!match) {
    const digits = cleaned.replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
  }
  const base = Number(match[1]);
  if (!Number.isFinite(base)) return 0;
  const suffix = (match[2] || '').toUpperCase();
  if (suffix === 'B') return Math.round(base * 1_000_000_000);
  if (suffix === 'M') return Math.round(base * 1_000_000);
  if (suffix === 'K') return Math.round(base * 1_000);
  return Math.round(base);
}

function cleanSubscriberText(raw: string): string {
  if (!raw) return '0';
  return raw
    .replace(/subscribers?/gi, '')
    .replace(/\s+/g, ' ')
    .trim() || '0';
}

function cleanViewsLabel(raw: string): string {
  if (!raw) return '0';
  if (/no views/i.test(raw)) return '0';
  const stripped = raw.replace(/\s*views?/gi, '').trim();
  return stripped || '0';
}

function formatRelativeTime(isoDate: string): string {
  const ms = Date.parse(isoDate);
  if (!Number.isFinite(ms)) return 'Recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'First 1 minute';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? '' : 's'} ago`;
  const years = Math.floor(days / 365);
  return `${years} year${years === 1 ? '' : 's'} ago`;
}

function proxyImageUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  let normalized = rawUrl.trim();
  if (normalized.startsWith('//')) normalized = `https:${normalized}`;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (!ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())) return '';
    return `https://yt-studio-backend.onrender.com/api/youtube/image?url=${encodeURIComponent(`https://${parsed.hostname}${parsed.pathname}${parsed.search}`)}`;
  } catch {
    return '';
  }
}

function normalizeYouTubeTarget(input: string): { targetUrl: string; directChannelId?: string } | null {
  const trimmed = input.trim();
  if (!trimmed || trimmed.length > 500) return null;

  // Direct handle like @parthk
  if (trimmed.startsWith('@')) {
    const handle = trimmed.slice(1).split(/[/?#\s]/)[0];
    if (!/^[a-zA-Z0-9._-]{2,60}$/.test(handle)) return null;
    return { targetUrl: `https://www.youtube.com/@${encodeURIComponent(handle)}` };
  }

  // Direct Channel ID like UCxxxxxxxxxxxxxxxxxxxxxx
  if (/^UC[a-zA-Z0-9_-]{20,26}$/.test(trimmed)) {
    return {
      targetUrl: `https://www.youtube.com/channel/${encodeURIComponent(trimmed)}`,
      directChannelId: trimmed,
    };
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) return null;

  // Short youtu.be/VIDEO_ID link
  if (host === 'youtu.be') {
    const vid = parsed.pathname.replace(/^\/+/, '').split('/')[0];
    if (!/^[a-zA-Z0-9_-]{11}$/.test(vid)) return null;
    return { targetUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(vid)}` };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  if (segments.length === 0) return null;

  // /channel/UC...
  if (segments[0] === 'channel' && segments[1] && /^UC[a-zA-Z0-9_-]{20,26}$/.test(segments[1])) {
    return {
      targetUrl: `https://www.youtube.com/channel/${encodeURIComponent(segments[1])}`,
      directChannelId: segments[1],
    };
  }

  // /@handle
  if (segments[0].startsWith('@')) {
    const handle = decodeURIComponent(segments[0].slice(1));
    if (!handle || handle.length > 80) return null;
    return { targetUrl: `https://www.youtube.com/@${encodeURIComponent(handle)}` };
  }

  // /c/Name or /user/Name
  if ((segments[0] === 'c' || segments[0] === 'user') && segments[1]) {
    const slug = decodeURIComponent(segments[1]);
    if (!slug || slug.length > 80) return null;
    return { targetUrl: `https://www.youtube.com/${segments[0]}/${encodeURIComponent(slug)}` };
  }

  // /watch?v=ID
  if (segments[0] === 'watch') {
    const vid = parsed.searchParams.get('v') || '';
    if (!/^[a-zA-Z0-9_-]{11}$/.test(vid)) return null;
    return { targetUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(vid)}` };
  }

  // /shorts/ID
  if (segments[0] === 'shorts' && segments[1] && /^[a-zA-Z0-9_-]{11}$/.test(segments[1])) {
    return { targetUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(segments[1])}` };
  }

  // Legacy custom URL youtube.com/ChannelName
  if (segments.length >= 1 && /^[a-zA-Z0-9._-]{2,80}$/.test(segments[0])) {
    return { targetUrl: `https://www.youtube.com/${encodeURIComponent(segments[0])}` };
  }

  return null;
}

async function safeFetchYouTubeText(url: string, timeoutMs = 10000): Promise<string> {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'www.youtube.com') {
    throw new Error('Blocked non-YouTube URL');
  }

  const res = await fetch(parsed.toString(), {
    method: 'GET',
    headers: YT_HEADERS,
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
  });

  // Verify final URL after redirects stayed on YouTube
  if (res.url) {
    const finalParsed = new URL(res.url);
    if (!ALLOWED_YOUTUBE_HOSTS.has(finalParsed.hostname.toLowerCase())) {
      throw new Error('Unexpected redirect outside YouTube');
    }
  }

  if (!res.ok) {
    throw new Error(`YouTube responded with status ${res.status}`);
  }

  return await res.text();
}

function extractJsonObject(html: string, markers: string[]): Record<string, unknown> | null {
  for (const marker of markers) {
    const idx = html.indexOf(marker);
    if (idx === -1) continue;
    const start = html.indexOf('{', idx + marker.length - 1);
    if (start === -1) continue;

    let depth = 0;
    let inString = false;
    let escaped = false;
    const maxLen = Math.min(html.length, start + 3_500_000);

    for (let i = start; i < maxLen; i++) {
      const ch = html[i];
      if (inString) {
        if (escaped) {
          escaped = false;
        } else if (ch === '\\') {
          escaped = true;
        } else if (ch === '"') {
          inString = false;
        }
        continue;
      }
      if (ch === '"') {
        inString = true;
      } else if (ch === '{') {
        depth++;
      } else if (ch === '}') {
        depth--;
        if (depth === 0) {
          try {
            return JSON.parse(html.slice(start, i + 1)) as Record<string, unknown>;
          } catch {
            break;
          }
        }
      }
    }
  }
  return null;
}

function extractMetaContent(html: string, key: string): string {
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`, 'i'),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return decodeXmlEntities(m[1]).trim();
  }
  return '';
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function readText(node: unknown): string {
  if (!node || typeof node !== 'object') return '';
  const rec = node as Record<string, unknown>;
  if (typeof rec.simpleText === 'string') return rec.simpleText;
  if (typeof rec.content === 'string') return rec.content;
  if (Array.isArray(rec.runs)) {
    return rec.runs
      .map((r) => (r && typeof r === 'object' && typeof (r as Record<string, unknown>).text === 'string' ? (r as Record<string, unknown>).text : ''))
      .join('');
  }
  return '';
}

function collectNodesByKey(root: unknown, targetKey: string, out: unknown[] = [], depth = 0): unknown[] {
  if (!root || typeof root !== 'object' || depth > 25) return out;
  if (Array.isArray(root)) {
    for (const item of root) collectNodesByKey(item, targetKey, out, depth + 1);
    return out;
  }
  const rec = root as Record<string, unknown>;
  if (targetKey in rec && rec[targetKey] && typeof rec[targetKey] === 'object') {
    out.push(rec[targetKey]);
  }
  for (const val of Object.values(rec)) {
    if (val && typeof val === 'object') {
      collectNodesByKey(val, targetKey, out, depth + 1);
    }
  }
  return out;
}

function extractChannelIdFromHtml(html: string, ytData: Record<string, unknown> | null): string {
  if (ytData) {
    const meta = (ytData.metadata as Record<string, unknown> | undefined)?.channelMetadataRenderer as
      | Record<string, unknown>
      | undefined;
    if (typeof meta?.externalId === 'string' && /^UC[a-zA-Z0-9_-]{20,26}$/.test(meta.externalId)) {
      return meta.externalId;
    }
    const header = ytData.header as Record<string, unknown> | undefined;
    const c4 = header?.c4TabbedHeaderRenderer as Record<string, unknown> | undefined;
    if (typeof c4?.channelId === 'string' && /^UC[a-zA-Z0-9_-]{20,26}$/.test(c4.channelId)) {
      return c4.channelId;
    }
  }

  const patterns = [
    /"externalId"\s*:\s*"(UC[a-zA-Z0-9_-]{20,26})"/,
    /"browseId"\s*:\s*"(UC[a-zA-Z0-9_-]{20,26})"/,
    /channel_id=(UC[a-zA-Z0-9_-]{20,26})/,
    /https:\/\/www\.youtube\.com\/channel\/(UC[a-zA-Z0-9_-]{20,26})/,
    /"channelId"\s*:\s*"(UC[a-zA-Z0-9_-]{20,26})"/,
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m?.[1]) return m[1];
  }
  return '';
}

function extractChannelHeaderInfo(html: string, ytData: Record<string, unknown> | null) {
  let name = '';
  let handle = '';
  let subscribers = '';
  let logoUrl = '';

  if (ytData) {
    const meta = (ytData.metadata as Record<string, unknown> | undefined)?.channelMetadataRenderer as
      | Record<string, unknown>
      | undefined;
    if (typeof meta?.title === 'string') name = meta.title;
    if (typeof meta?.vanityChannelUrl === 'string') {
      const m = meta.vanityChannelUrl.match(/@[^/?#]+/);
      if (m) handle = m[0];
    }
    const metaThumbs = ((meta?.avatar as Record<string, unknown> | undefined)?.thumbnails ?? []) as Array<{
      url?: string;
    }>;
    if (metaThumbs.length > 0 && metaThumbs[metaThumbs.length - 1]?.url) {
      logoUrl = metaThumbs[metaThumbs.length - 1].url || '';
    }

    // Legacy c4TabbedHeaderRenderer
    const c4 = (ytData.header as Record<string, unknown> | undefined)?.c4TabbedHeaderRenderer as
      | Record<string, unknown>
      | undefined;
    if (c4) {
      if (!name && typeof c4.title === 'string') name = c4.title;
      const subText = readText(c4.subscriberCountText);
      if (subText) subscribers = cleanSubscriberText(subText);
      const handleText = readText(c4.channelHandleText);
      if (handleText) handle = handleText.startsWith('@') ? handleText : `@${handleText}`;
      const c4Thumbs = ((c4.avatar as Record<string, unknown> | undefined)?.thumbnails ?? []) as Array<{
        url?: string;
      }>;
      if (c4Thumbs.length > 0 && c4Thumbs[c4Thumbs.length - 1]?.url) {
        logoUrl = c4Thumbs[c4Thumbs.length - 1].url || logoUrl;
      }
    }

    // Modern pageHeaderViewModel
    const pageHeaders = collectNodesByKey(ytData.header, 'pageHeaderViewModel');
    for (const ph of pageHeaders) {
      const rec = ph as Record<string, unknown>;
      const titleText = readText(
        ((rec.title as Record<string, unknown> | undefined)?.dynamicTextViewModel as
          | Record<string, unknown>
          | undefined)?.text
      );
      if (titleText) name = titleText;

      const metaRows = ((
        (rec.metadata as Record<string, unknown> | undefined)?.contentMetadataViewModel as
          | Record<string, unknown>
          | undefined
      )?.metadataRows ?? []) as Array<{ metadataParts?: Array<{ text?: unknown }> }>;

      for (const row of metaRows) {
        for (const part of row.metadataParts ?? []) {
          const txt = readText(part.text).trim();
          if (!txt) continue;
          if (txt.startsWith('@') && !handle) {
            handle = txt;
          } else if (/subscriber/i.test(txt) && !subscribers) {
            subscribers = cleanSubscriberText(txt);
          }
        }
      }

      const sources = collectNodesByKey(rec.image, 'sources');
      for (const srcArr of sources) {
        if (Array.isArray(srcArr) && srcArr.length > 0) {
          const last = srcArr[srcArr.length - 1] as { url?: string };
          if (typeof last?.url === 'string' && last.url) {
            logoUrl = last.url;
          }
        }
      }
    }
  }

  if (!name) {
    name = extractMetaContent(html, 'og:title').replace(/\s*-\s*YouTube$/i, '').trim();
  }
  if (!logoUrl) {
    logoUrl = extractMetaContent(html, 'og:image');
  }
  if (!subscribers) {
    const m = html.match(/"subscriberCountText"\s*:\s*\{"(?:accessibility|simpleText)[^}]*"simpleText"\s*:\s*"([^"]+)"/);
    if (m?.[1]) subscribers = cleanSubscriberText(m[1]);
  }
  if (!subscribers) {
    const m = html.match(/"content"\s*:\s*"([\d.,]+\s*[KMB]?\s+subscribers?)"/i);
    if (m?.[1]) subscribers = cleanSubscriberText(m[1]);
  }
  if (!handle) {
    const m = html.match(/"channelHandleText"\s*:\s*\{[^}]*"text"\s*:\s*"(@[^"]+)"/);
    if (m?.[1]) handle = m[1];
  }

  return {
    name: name || 'YouTube Channel',
    handle: handle || `@${(name || 'channel').toLowerCase().replace(/[^a-z0-9]/g, '') || 'channel'}`,
    subscribers: subscribers || '0',
    logoUrl,
  };
}

function parseRssFeed(xml: string): Map<string, Partial<ImportedVideo>> {
  const map = new Map<string, Partial<ImportedVideo>>();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) || [];
  for (const entry of entries) {
    const vidMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const videoId = vidMatch?.[1]?.trim();
    if (!videoId) continue;

    const titleMatch = entry.match(/<title>([\s\S]*?)<\/title>/);
    const publishedMatch = entry.match(/<published>([^<]+)<\/published>/);
    const linkMatch = entry.match(/<link[^>]+href=["']([^"']+)["']/);
    const viewsMatch = entry.match(/<media:statistics[^>]+views=["'](\d+)["']/);
    const likesMatch = entry.match(/<media:starRating[^>]+count=["'](\d+)["']/);
    const thumbMatch = entry.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/);

    const publishedIso = publishedMatch?.[1]?.trim() || '';
    const publishedAtMs = publishedIso ? Date.parse(publishedIso) : 0;
    const viewsNum = viewsMatch?.[1] ? Number(viewsMatch[1]) : 0;
    const likesNum = likesMatch?.[1] ? Number(likesMatch[1]) : 0;
    const href = linkMatch?.[1] || '';

    map.set(videoId, {
      videoId,
      title: titleMatch?.[1] ? decodeXmlEntities(titleMatch[1]).trim() : 'Untitled Video',
      format: href.includes('/shorts/') ? 'short' : 'video',
      publishedAtMs: Number.isFinite(publishedAtMs) ? publishedAtMs : 0,
      publishedLabel: publishedIso ? formatRelativeTime(publishedIso) : 'Recently',
      viewsNum,
      views: formatCompactCount(viewsNum),
      likes: likesNum > 0 ? formatCompactCount(likesNum) : '0',
      thumbnailUrl: thumbMatch?.[1] || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    });
  }
  return map;
}

function extractVideosFromTab(ytData: Record<string, unknown> | null, limit = 15): ImportedVideo[] {
  if (!ytData) return [];
  const results: ImportedVideo[] = [];
  const seen = new Set<string>();

  const renderers = collectNodesByKey(ytData, 'videoRenderer');
  for (const raw of renderers) {
    if (results.length >= limit) break;
    const v = raw as Record<string, unknown>;
    const videoId = typeof v.videoId === 'string' ? v.videoId : '';
    if (!videoId || seen.has(videoId)) continue;
    seen.add(videoId);

    const title = readText(v.title) || 'Untitled Video';
    const shortView = readText(v.shortViewCountText);
    const fullView = readText(v.viewCountText);
    const viewsText = shortView || fullView || '0';
    const viewsNum = parseViewTextToNumber(fullView || shortView);
    const publishedLabel = readText(v.publishedTimeText) || 'Recently';
    const durationText = readText(v.lengthText) || '';

    const thumbs = ((v.thumbnail as Record<string, unknown> | undefined)?.thumbnails ?? []) as Array<{
      url?: string;
    }>;
    const thumbUrl =
      thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

    results.push({
      id: `yt-${videoId}`,
      videoId,
      title,
      thumbnailUrl: thumbUrl,
      format: 'video',
      publishedLabel,
      publishedAtMs: 0,
      views: cleanViewsLabel(viewsText),
      viewsNum,
      likes: '0',
      commentsCount: '0',
      durationText,
    });
  }
  return results;
}

function extractShortsFromTab(ytData: Record<string, unknown> | null, limit = 15): ImportedVideo[] {
  if (!ytData) return [];
  const results: ImportedVideo[] = [];
  const seen = new Set<string>();

  // Newer shortsLockupViewModel
  const lockups = collectNodesByKey(ytData, 'shortsLockupViewModel');
  for (const raw of lockups) {
    if (results.length >= limit) break;
    const s = raw as Record<string, unknown>;
    const tap = s.onTap as Record<string, unknown> | undefined;
    const videoId =
      (((tap?.innertubeCommand as Record<string, unknown> | undefined)?.reelWatchEndpoint as
        | Record<string, unknown>
        | undefined)?.videoId as string | undefined) || '';
    if (!videoId || seen.has(videoId)) continue;
    seen.add(videoId);

    const overlay = s.overlayMetadata as Record<string, unknown> | undefined;
    const title = readText(overlay?.primaryText) || 'Short';
    const viewRaw = readText(overlay?.secondaryText) || '0';
    const viewsNum = parseViewTextToNumber(viewRaw);

    const sources = ((s.thumbnail as Record<string, unknown> | undefined)?.sources ?? []) as Array<{
      url?: string;
    }>;
    const thumbUrl =
      sources[sources.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/oar2.jpg`;

    results.push({
      id: `yt-${videoId}`,
      videoId,
      title,
      thumbnailUrl: thumbUrl,
      format: 'short',
      publishedLabel: 'Recent Short',
      publishedAtMs: 0,
      views: cleanViewsLabel(viewRaw),
      viewsNum,
      likes: '0',
      commentsCount: '0',
      durationText: '0:30',
    });
  }

  // Fallback reelItemRenderer
  if (results.length === 0) {
    const reels = collectNodesByKey(ytData, 'reelItemRenderer');
    for (const raw of reels) {
      if (results.length >= limit) break;
      const r = raw as Record<string, unknown>;
      const videoId = typeof r.videoId === 'string' ? r.videoId : '';
      if (!videoId || seen.has(videoId)) continue;
      seen.add(videoId);

      const title = readText(r.headline) || 'Short';
      const viewRaw = readText(r.viewCountText) || '0';
      const viewsNum = parseViewTextToNumber(viewRaw);
      const thumbs = ((r.thumbnail as Record<string, unknown> | undefined)?.thumbnails ?? []) as Array<{
        url?: string;
      }>;
      const thumbUrl =
        thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

      results.push({
        id: `yt-${videoId}`,
        videoId,
        title,
        thumbnailUrl: thumbUrl,
        format: 'short',
        publishedLabel: 'Recent Short',
        publishedAtMs: 0,
        views: cleanViewsLabel(viewRaw),
        viewsNum,
        likes: '0',
        commentsCount: '0',
        durationText: '0:30',
      });
    }
  }

  return results;
}

async function fetchVideoEngagement(
  videoId: string
): Promise<{ likes?: string; commentsCount?: string; views?: string; viewsNum?: number }> {
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return {};
  try {
    const html = await safeFetchYouTubeText(`https://www.youtube.com/watch?v=${videoId}`, 4500);
    let likes: string | undefined;
    let commentsCount: string | undefined;
    let views: string | undefined;
    let viewsNum: number | undefined;

    // Extract like count from serialized watch data
    const likeFactMatch = html.match(/"likeCount"\s*:\s*"?(\d+)"?/);
    if (likeFactMatch?.[1]) {
      const n = Number(likeFactMatch[1]);
      if (Number.isFinite(n)) likes = formatCompactCount(n);
    }
    if (!likes) {
      const toggledMatch = html.match(/"defaultText"\s*:\s*\{[^}]*"accessibilityData"\s*:\s*\{"label"\s*:\s*"([\d,]+)\s+likes?"/i);
      if (toggledMatch?.[1]) {
        likes = formatCompactCount(Number(toggledMatch[1].replace(/,/g, '')));
      }
    }

    // Extract view count
    const viewMatch = html.match(/"viewCount"\s*:\s*"(\d+)"/);
    if (viewMatch?.[1]) {
      const n = Number(viewMatch[1]);
      if (Number.isFinite(n)) {
        viewsNum = n;
        views = formatCompactCount(n);
      }
    }

    // Extract comment count label if present
    const commentMatch = html.match(
      /"contextualInfo"\s*:\s*\{"runs"\s*:\s*\[\{"text"\s*:\s*"([\d.,]+[KMB]?)"\}/
    );
    if (commentMatch?.[1]) {
      commentsCount = commentMatch[1];
    }

    return { likes, commentsCount, views, viewsNum };
  } catch {
    return {};
  }
}

async function importYouTubeChannel(rawInput: string): Promise<ImportedChannelPayload> {
  const normalized = normalizeYouTubeTarget(rawInput);
  if (!normalized) {
    throw new Error('INVALID_URL');
  }

  let initialHtml = await safeFetchYouTubeText(normalized.targetUrl, 10000);
  let initialData = extractJsonObject(initialHtml, [
    'var ytInitialData = {',
    'window["ytInitialData"] = {',
  ]);

  const channelId =
    normalized.directChannelId || extractChannelIdFromHtml(initialHtml, initialData);

  if (!channelId) {
    throw new Error('CHANNEL_NOT_FOUND');
  }

  // If the user pasted a video URL, fetch the channel homepage to get full header metadata
  if (normalized.targetUrl.includes('/watch?v=')) {
    initialHtml = await safeFetchYouTubeText(
      `https://www.youtube.com/channel/${channelId}`,
      10000
    );
    initialData = extractJsonObject(initialHtml, [
      'var ytInitialData = {',
      'window["ytInitialData"] = {',
    ]);
  }

  const headerInfo = extractChannelHeaderInfo(initialHtml, initialData);

  // Fetch RSS feed, /videos tab, and /shorts tab in parallel
  const [rssResult, videosResult, shortsResult] = await Promise.allSettled([
    safeFetchYouTubeText(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, 8000),
    safeFetchYouTubeText(`https://www.youtube.com/channel/${channelId}/videos`, 8000),
    safeFetchYouTubeText(`https://www.youtube.com/channel/${channelId}/shorts`, 8000),
  ]);

  const rssMap =
    rssResult.status === 'fulfilled' ? parseRssFeed(rssResult.value) : new Map<string, Partial<ImportedVideo>>();

  const longVideos =
    videosResult.status === 'fulfilled'
      ? extractVideosFromTab(
          extractJsonObject(videosResult.value, [
            'var ytInitialData = {',
            'window["ytInitialData"] = {',
          ]),
          15
        )
      : [];

  const shortVideos =
    shortsResult.status === 'fulfilled'
      ? extractShortsFromTab(
          extractJsonObject(shortsResult.value, [
            'var ytInitialData = {',
            'window["ytInitialData"] = {',
          ]),
          15
        )
      : [];

  // Merge all discovered videos keyed by videoId
  const merged = new Map<string, ImportedVideo>();

  for (const v of longVideos) {
    merged.set(v.videoId, v);
  }
  for (const s of shortVideos) {
    merged.set(s.videoId, s);
  }
  for (const [vid, r] of rssMap.entries()) {
    const existing = merged.get(vid);
    if (existing) {
      merged.set(vid, {
        ...existing,
        title: existing.title || r.title || 'Untitled Video',
        format: r.format === 'short' ? 'short' : existing.format,
        publishedAtMs: r.publishedAtMs || existing.publishedAtMs,
        publishedLabel:
          existing.publishedLabel && existing.publishedLabel !== 'Recent Short'
            ? existing.publishedLabel
            : r.publishedLabel || existing.publishedLabel,
        viewsNum: r.viewsNum && r.viewsNum > existing.viewsNum ? r.viewsNum : existing.viewsNum,
        views:
          r.viewsNum && r.viewsNum > existing.viewsNum
            ? formatCompactCount(r.viewsNum)
            : existing.views,
        likes: r.likes && r.likes !== '0' ? r.likes : existing.likes,
      });
    } else {
      merged.set(vid, {
        id: `yt-${vid}`,
        videoId: vid,
        title: r.title || 'Untitled Video',
        thumbnailUrl: r.thumbnailUrl || `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
        format: r.format || 'video',
        publishedLabel: r.publishedLabel || 'Recently',
        publishedAtMs: r.publishedAtMs || 0,
        views: r.views || '0',
        viewsNum: r.viewsNum || 0,
        likes: r.likes || '0',
        commentsCount: '0',
        durationText: r.format === 'short' ? '0:30' : '4:12',
      });
    }
  }

  // Sort strictly by newest RSS publishedAtMs first, preserving tab order for older items
  const allVideos = Array.from(merged.values())
    .sort((a, b) => {
      if (a.publishedAtMs && b.publishedAtMs) return b.publishedAtMs - a.publishedAtMs;
      if (a.publishedAtMs) return -1;
      if (b.publishedAtMs) return 1;
      return 0;
    })
    .slice(0, 12);

  // Enrich the top 6 latest videos with live public like & comment counts in parallel
  const topToEnrich = allVideos.slice(0, 6);
  const enrichResults = await Promise.allSettled(
    topToEnrich.map((v) => fetchVideoEngagement(v.videoId))
  );
  enrichResults.forEach((res, idx) => {
    if (res.status !== 'fulfilled') return;
    const stats = res.value;
    if (stats.likes) topToEnrich[idx].likes = stats.likes;
    if (stats.commentsCount) topToEnrich[idx].commentsCount = stats.commentsCount;
    if (stats.views && typeof stats.viewsNum === 'number' && stats.viewsNum >= topToEnrich[idx].viewsNum) {
      topToEnrich[idx].views = stats.views;
      topToEnrich[idx].viewsNum = stats.viewsNum;
    }
  });

  // Compute aggregate recent public views (user can freely edit afterward)
  const totalRecentViews = allVideos.reduce((acc, v) => acc + (v.viewsNum || 0), 0);
  const est48h = Math.max(0, Math.round(totalRecentViews * 0.08));

  const proxiedVideos = allVideos.map((v) => ({
    ...v,
    thumbnailUrl: proxyImageUrl(v.thumbnailUrl),
  }));

  return {
    channel: {
      channelId,
      name: headerInfo.name,
      handle: headerInfo.handle,
      subscribers: headerInfo.subscribers,
      logoUrl: proxyImageUrl(headerInfo.logoUrl),
      avatarText: (headerInfo.name || 'Y').trim().charAt(0).toUpperCase(),
      sourceUrl: `https://www.youtube.com/channel/${channelId}`,
    },
    analytics: {
      views: formatCompactCount(totalRecentViews),
      realtime48hViews: formatCompactCount(est48h),
    },
    videos: proxiedVideos,
    importedCount: proxiedVideos.length,
  };
}

async function startServer() {
  const app = express();
    app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  // POST /api/youtube/import — Fetch public YouTube channel profile & latest public videos
  app.post('/api/youtube/import', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    if (!rawUrl.trim()) {
      res.status(400).json({ error: 'Please paste a YouTube channel link or @handle.' });
      return;
    }

    try {
      const data = await importYouTubeChannel(rawUrl);
      res.json(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'INVALID_URL') {
        res.status(400).json({
          error:
            'Please enter a valid YouTube channel link (e.g. youtube.com/@handle, /channel/UC..., or @handle).',
        });
        return;
      }
      if (msg === 'CHANNEL_NOT_FOUND') {
        res.status(404).json({
          error: 'Channel not found or has no public profile accessible.',
        });
        return;
      }
      res.status(502).json({
        error: 'Could not load public data from YouTube right now. Please check the link and try again.',
      });
    }
  });

  // GET /api/youtube/image — Strictly allowlisted proxy for YouTube avatars & thumbnails
  app.get('/api/youtube/image', async (req, res) => {
    const raw = typeof req.query.url === 'string' ? req.query.url : '';
    if (!raw || raw.length > 1000) {
      res.status(400).end();
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      res.status(400).end();
      return;
    }

    if (
      parsed.protocol !== 'https:' ||
      !ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase())
    ) {
      res.status(403).end();
      return;
    }

    try {
      const upstream = await fetch(parsed.toString(), {
        method: 'GET',
        redirect: 'error',
        headers: {
          'User-Agent': YT_HEADERS['User-Agent'],
          Accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
        },
        signal: AbortSignal.timeout(8000),
      });

      if (!upstream.ok) {
        res.status(404).end();
        return;
      }

      const contentType = upstream.headers.get('content-type') || '';
      if (!contentType.startsWith('image/')) {
        res.status(415).end();
        return;
      }

      const contentLength = Number(upstream.headers.get('content-length') || '0');
      if (contentLength > 5 * 1024 * 1024) {
        res.status(413).end();
        return;
      }

      const buffer = Buffer.from(await upstream.arrayBuffer());
      if (buffer.byteLength > 5 * 1024 * 1024) {
        res.status(413).end();
        return;
      }

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(buffer);
    } catch {
      res.status(502).end();
    }
  });

  if (IS_PROD) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('App not built yet.');
      }
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Creator Studio server listening on http://localhost:${PORT}`);
  });
}

startServer();
