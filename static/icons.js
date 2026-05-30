(function (w) {
  const EXT_CATEGORY = {
    png: "image", jpg: "image", jpeg: "image", webp: "image", gif: "image",
    bmp: "image", tiff: "image", tif: "image", ico: "image",
    mp3: "audio", wav: "audio", flac: "audio", aac: "audio", ogg: "audio",
    m4a: "audio", wma: "audio",
    mp4: "video", webm: "video", mkv: "video", avi: "video", mov: "video",
    wmv: "video", flv: "video",
    pdf: "pdf", csv: "data", tsv: "data", json: "data", xlsx: "data",
    parquet: "data", txt: "text",
  };

  const CATEGORY_META = {
    image: { label: "이미지", paper: "#f0fdfa", fold: "#99f6e4" },
    audio: { label: "오디오", paper: "#fff7ed", fold: "#fdba74" },
    video: { label: "비디오", paper: "#f5f3ff", fold: "#c4b5fd" },
    pdf: { label: "PDF", paper: "#fef2f2", fold: "#fca5a5" },
    data: { label: "데이터", paper: "#eff6ff", fold: "#93c5fd" },
    text: { label: "텍스트", paper: "#f8fafc", fold: "#cbd5e1" },
    file: { label: "파일", paper: "#f8fafc", fold: "#cbd5e1" },
  };

  const EXT_ACCENT = {
    webp: "#22c55e", png: "#3b82f6", jpg: "#8b5cf6", jpeg: "#8b5cf6",
    gif: "#f59e0b", pdf: "#dc2626", mp3: "#f97316", mp4: "#a855f7",
    csv: "#059669", xlsx: "#16a34a", json: "#eab308", box: "#2563eb",
  };

  const GLYPHS = {
    image: '<g fill="GLYPH" opacity="0.85"><circle cx="24" cy="22" r="3"/><path d="M14 32l5-6 4 4 6-8 9 10H14z"/></g>',
    audio: '<g fill="GLYPH" opacity="0.85"><path d="M22 16v12a3 3 0 1 0 2 2.8V19h5v-3h-7z"/></g>',
    video: '<g fill="GLYPH" opacity="0.85"><path d="M16 18h10v10H16V18zm12 2 4-2.5v9L28 24v-4z"/></g>',
    pdf: '<g fill="GLYPH" opacity="0.85"><path d="M18 20h12v1.5H18V20zm0 3h12v1.5H18V23z"/></g>',
    data: '<g fill="GLYPH" opacity="0.85"><path d="M17 19h14v2H17v-2zm0 4h14v2H17v-2zm0 4h10v2H17v-2z"/></g>',
    text: '<g fill="GLYPH" opacity="0.85"><path d="M20 18h8v2h-6v10h-2V20h-6v-2h6z"/></g>',
    file: '<g fill="GLYPH" opacity="0.85"><path d="M20 18h10v2H20v-2zm0 4h10v2H20v-2z"/></g>',
  };

  function categoryOf(ext) {
    const key = (ext || "").toLowerCase().replace(/^\./, "");
    if (key === "box") return "pdf";
    return EXT_CATEGORY[key] || "file";
  }

  function metaOf(ext) {
    return CATEGORY_META[categoryOf(ext)] || CATEGORY_META.file;
  }

  function accentOf(ext) {
    const key = (ext || "").toLowerCase().replace(/^\./, "");
    return EXT_ACCENT[key] || metaOf(ext).color || "#64748b";
  }

  function formatBadge(ext) {
    const key = (ext || "file").toLowerCase().replace(/^\./, "");
    if (key === "jpeg") return "JPG";
    if (key === "box") return "BOX";
    const raw = key.toUpperCase();
    return raw.length > 5 ? raw.slice(0, 5) : raw;
  }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function buildDocIcon(label, cat, accent, size) {
    const meta = CATEGORY_META[cat] || CATEGORY_META.file;
    const glyph = (GLYPHS[cat] || GLYPHS.file).split("GLYPH").join(accent);
    const h = Math.round(size * 1.167);
    return (
      '<span class="doc-icon" style="width:' + size + "px;height:" + h + 'px" aria-hidden="true">' +
      '<svg width="' + size + '" height="' + h + '" viewBox="0 0 48 56" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M6 4h26l10 10v38a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill="' + meta.paper + '" stroke="#cbd5e1" stroke-width="1.2"/>' +
      '<path d="M32 4h10v10L32 4z" fill="' + meta.fold + '"/>' +
      glyph +
      '<rect x="4" y="44" width="40" height="12" rx="2" fill="' + accent + '"/>' +
      '<text x="24" y="53" text-anchor="middle" fill="#fff" font-size="8" font-weight="700" font-family="Segoe UI,sans-serif">' + label + "</text>" +
      "</svg></span>"
    );
  }

  function iconSvg(ext, size) {
    size = size || 48;
    const cat = categoryOf(ext);
    const accent = accentOf(ext);
    return buildDocIcon(formatBadge(ext), cat, accent, size);
  }

  w.CBIcons = {
    categoryOf: categoryOf,
    metaOf: metaOf,
    formatBadge: formatBadge,
    formatSize: formatSize,
    iconSvg: iconSvg,
  };
})(window);
