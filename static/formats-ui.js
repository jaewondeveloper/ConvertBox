(function (w) {
  var I = w.CBIcons;
  var R = w.CBRegistry;
  var GROUP_ORDER = ["image", "pdf", "data", "audio", "video", "text", "file"];
  var CATEGORY_LABELS = {
    image: { label: "이미지", ext: "png" },
    audio: { label: "오디오", ext: "mp3" },
    video: { label: "비디오", ext: "mp4" },
    pdf: { label: "PDF", ext: "pdf" },
    data: { label: "데이터", ext: "csv" },
    text: { label: "텍스트", ext: "txt" },
    file: { label: "기타", ext: "file" },
  };

  function renderFormatsHtml() {
    var pairs = R.allFormatPairs();
    var byCategory = {};
    pairs.forEach(function (p) {
      var cat = I.categoryOf(p.from);
      if (!byCategory[cat]) byCategory[cat] = [];
      byCategory[cat].push(p);
    });

    return GROUP_ORDER.filter(function (c) { return byCategory[c]; })
      .map(function (cat) {
        var meta = CATEGORY_LABELS[cat] || { label: cat, ext: "file" };
        var chips = byCategory[cat].map(function (p) {
          return (
            '<div class="format-row">' +
            '<span class="format-end">' + I.iconSvg(p.from, 32) +
            '<span class="format-end-text"><strong>' + I.formatBadge(p.from) + "</strong>" +
            "<small>" + I.metaOf(p.from).label + "</small></span></span>" +
            '<span class="format-arrow" aria-hidden="true">→</span>' +
            '<span class="format-end">' + I.iconSvg(p.to, 32) +
            '<span class="format-end-text"><strong>' + I.formatBadge(p.to) + "</strong>" +
            "<small>" + I.metaOf(p.to).label + "</small></span></span>" +
            "</div>"
          );
        }).join("");
        return (
          '<div class="format-group">' +
          '<div class="format-group-header">' + I.iconSvg(meta.ext, 32) +
          "<span>" + meta.label + '</span><span class="muted-count">(' +
          byCategory[cat].length + ")</span></div>" +
          '<div class="format-chips">' + chips + "</div></div>"
        );
      }).join("");
  }

  w.CBFormatsUI = { renderFormatsHtml: renderFormatsHtml };
})(window);
