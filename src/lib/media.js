// ============================================================================
// Classroom Media & Smart Link Helpers
// - Safe clickable link parsing + compact human-readable display labels
// - Client-side Canvas image resizing & WebP/JPEG compression for fast sync
// ============================================================================

const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:']);

function truncateText(str, maxLen = 30) {
  const s = String(str || '').trim();
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen - 1).trimEnd() + '…';
}

function humanizeSlug(segment) {
  try {
    return decodeURIComponent(segment).replace(/[-_]+/g, ' ').trim();
  } catch {
    return segment.replace(/[-_]+/g, ' ').trim();
  }
}

export function isSafeHttpUrl(raw) {
  if (!raw) return false;
  try {
    const u = new URL(raw);
    return SAFE_URL_PROTOCOLS.has(u.protocol);
  } catch {
    return false;
  }
}

export function isSafeImageSrc(src) {
  const s = String(src || '').trim();
  if (!s) return false;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(s)) return true;
  return isSafeHttpUrl(s);
}

/**
 * Parses a card reference string.
 * Supports:
 *   - Plain URL: "https://docs.google.com/document/d/..."
 *   - Domain with www: "www.figma.com/file/..."
 *   - Custom label + URL: "สไลด์บทที่ 4 | https://..."
 *   - Plain non-URL text: "หนังสือหน้า 42"
 */
export function parseReferenceLink(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;

  let customLabel = '';
  let candidate = text;

  const pipeIdx = text.indexOf('|');
  if (pipeIdx > 0) {
    const left = text.slice(0, pipeIdx).trim();
    const right = text.slice(pipeIdx + 1).trim();
    if (/^(https?:\/\/|www\.)/i.test(right)) {
      customLabel = left;
      candidate = right;
    }
  }

  let normalized = candidate;
  if (/^www\./i.test(normalized)) {
    normalized = `https://${normalized}`;
  }

  if (!/^https?:\/\//i.test(normalized)) {
    return { isLink: false, href: '', label: truncateText(text, 44), fullText: text };
  }

  let parsed;
  try {
    parsed = new URL(normalized);
    if (!SAFE_URL_PROTOCOLS.has(parsed.protocol)) {
      return { isLink: false, href: '', label: truncateText(text, 44), fullText: text };
    }
  } catch {
    return { isLink: false, href: '', label: truncateText(text, 44), fullText: text };
  }

  if (customLabel) {
    return { isLink: true, href: parsed.href, label: truncateText(customLabel, 34), fullText: parsed.href };
  }

  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  const pathParts = parsed.pathname.split('/').filter(Boolean);

  let label = '';

  if (host === 'docs.google.com') {
    const kind = pathParts[0];
    if (kind === 'document') label = 'Google Docs';
    else if (kind === 'spreadsheets') label = 'Google Sheets';
    else if (kind === 'presentation') label = 'Google Slides';
    else if (kind === 'forms') label = 'Google Forms';
    else label = 'Google Docs';
  } else if (host === 'drive.google.com') {
    label = 'Google Drive';
  } else if (host === 'figma.com' || host.endsWith('.figma.com')) {
    const slug = pathParts[2] ? humanizeSlug(pathParts[2]) : '';
    label = slug ? `Figma · ${truncateText(slug, 18)}` : 'Figma';
  } else if (host === 'github.com') {
    if (pathParts.length >= 4 && (pathParts[2] === 'pull' || pathParts[2] === 'issues')) {
      const prefix = pathParts[2] === 'pull' ? 'PR' : 'Issue';
      label = `GitHub · ${pathParts[1]} ${prefix} #${pathParts[3]}`;
    } else if (pathParts.length >= 2) {
      label = `GitHub · ${truncateText(`${pathParts[0]}/${pathParts[1]}`, 22)}`;
    } else {
      label = 'GitHub';
    }
  } else if (host === 'youtube.com' || host === 'youtu.be' || host === 'm.youtube.com') {
    label = 'YouTube';
  } else if (host === 'canva.com') {
    label = 'Canva';
  } else if (host === 'notion.so' || host.endsWith('.notion.site')) {
    label = 'Notion';
  } else if (host === 'miro.com') {
    label = 'Miro';
  } else {
    const firstSeg = pathParts[0] ? `/${truncateText(humanizeSlug(pathParts[0]), 14)}` : '';
    label = truncateText(`${host}${firstSeg}`, 28);
  }

  return {
    isLink: true,
    href: parsed.href,
    label,
    fullText: parsed.href
  };
}

/**
 * Compresses an uploaded/pasted image file client-side to a compact Data URL
 * (max 960px dimension, WebP with JPEG fallback) so multi-student sync stays fast.
 */
export function compressImageFile(file, { maxDim = 960, quality = 0.78 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type?.startsWith('image/')) {
      reject(new Error('กรุณาเลือกไฟล์รูปภาพ (PNG, JPG, WebP หรือ GIF)'));
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      reject(new Error('ไฟล์รูปภาพมีขนาดใหญ่เกิน 12 MB'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์รูปภาพไม่ถูกต้องหรือเสียหาย'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('เบราว์เซอร์ไม่รองรับการประมวลผลรูปภาพ'));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = '';
        try {
          dataUrl = canvas.toDataURL('image/webp', quality);
        } catch {}
        if (!dataUrl || !dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        // If still over ~240KB base64, do one more gentle pass at lower quality
        if (dataUrl.length > 260000) {
          const smaller = canvas.toDataURL('image/jpeg', 0.62);
          if (smaller.length < dataUrl.length) dataUrl = smaller;
        }

        resolve({ dataUrl, width, height, approxKb: Math.max(1, Math.round((dataUrl.length * 0.75) / 1024)) });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
