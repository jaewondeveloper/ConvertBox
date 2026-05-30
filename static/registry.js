(function (w) {
  const IMAGE = ["png", "jpg", "jpeg", "webp", "gif", "bmp", "tiff", "tif", "ico"];
  const AUDIO = ["mp3", "wav", "flac", "aac", "ogg", "m4a", "wma"];
  const VIDEO = ["mp4", "webm", "mkv", "avi", "mov", "wmv", "flv"];
  const DATA = ["csv", "json", "xlsx", "tsv", "parquet"];
  const IMAGE_FOR_PDF = ["png", "jpg", "jpeg", "webp", "bmp", "tiff", "tif"];

  function pairsWithin(exts) {
    const out = [];
    for (let i = 0; i < exts.length; i++) {
      for (let j = 0; j < exts.length; j++) {
        if (exts[i] !== exts[j]) out.push({ from: exts[i], to: exts[j] });
      }
    }
    return out;
  }

  function buildAllPairs() {
    const seen = {};
    const rows = [];
    function add(from, to) {
      const key = from + ":" + to;
      if (seen[key]) return;
      seen[key] = true;
      rows.push({ from: from, to: to });
    }
    pairsWithin(IMAGE).forEach(function (p) { add(p.from, p.to); });
    pairsWithin(DATA).forEach(function (p) { add(p.from, p.to); });
    pairsWithin(AUDIO.concat(VIDEO)).forEach(function (p) { add(p.from, p.to); });
    IMAGE_FOR_PDF.forEach(function (img) { add(img, "pdf"); });
    add("pdf", "txt");
    return rows.sort(function (a, b) {
      return a.from.localeCompare(b.from) || a.to.localeCompare(b.to);
    });
  }

  const ALL_PAIRS = buildAllPairs();
  const BROWSER_IMAGE_OUT = { png: 1, jpg: 1, jpeg: 1, webp: 1, gif: 1 };
  const BROWSER_DATA = { csv: 1, json: 1, tsv: 1 };

  function normalizeExt(filename) {
    const ext = (filename.split(".").pop() || "").toLowerCase();
    if (ext === "jpeg") return "jpg";
    if (ext === "tif") return "tiff";
    return ext;
  }

  function allFormatPairs() {
    return ALL_PAIRS;
  }

  function targetsForSource(sourceExt) {
    const src = sourceExt.toLowerCase();
    const set = {};
    ALL_PAIRS.forEach(function (p) {
      if (p.from === src) set[p.to] = true;
    });
    return Object.keys(set).sort();
  }

  function findPair(sourceExt, targetExt) {
    const src = sourceExt.toLowerCase();
    const dst = targetExt.toLowerCase();
    return ALL_PAIRS.some(function (p) { return p.from === src && p.to === dst; });
  }

  function canConvertInBrowser(sourceExt, targetExt) {
    const src = sourceExt.toLowerCase();
    const dst = targetExt.toLowerCase();
    if (!findPair(src, dst)) return false;
    if (IMAGE.indexOf(src) >= 0 && BROWSER_IMAGE_OUT[dst]) return true;
    if (BROWSER_DATA[src] && BROWSER_DATA[dst]) return true;
    if (IMAGE_FOR_PDF.indexOf(src) >= 0 && dst === "pdf") return true;
    if (src === "pdf" && dst === "txt") return true;
    return false;
  }

  function needsCli(sourceExt, targetExt) {
    return findPair(sourceExt, targetExt) && !canConvertInBrowser(sourceExt, targetExt);
  }

  w.CBRegistry = {
    normalizeExt: normalizeExt,
    allFormatPairs: allFormatPairs,
    targetsForSource: targetsForSource,
    canConvertInBrowser: canConvertInBrowser,
    needsCli: needsCli,
  };
})(window);
