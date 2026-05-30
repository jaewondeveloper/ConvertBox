(function (w) {
  var R = w.CBRegistry;
  var MIME = {
    png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
    webp: "image/webp", gif: "image/gif",
  };

  function loadScript(src, globalCheck) {
    return new Promise(function (resolve, reject) {
      if (globalCheck && globalCheck()) return resolve();
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        existing.addEventListener("load", function () { resolve(); });
        return;
      }
      var s = document.createElement("script");
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("라이브러리 로드 실패: " + src)); };
      document.head.appendChild(s);
    });
  }

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("이미지를 읽을 수 없습니다."));
      };
      img.src = url;
    });
  }

  function convertImage(file, targetExt) {
    var out = targetExt === "jpeg" ? "jpg" : targetExt;
    var mime = MIME[out] || MIME[targetExt];
    if (!mime) return Promise.reject(new Error("브라우저에서 " + targetExt + " 변환을 지원하지 않습니다."));

    return loadImage(file).then(function (img) {
      var canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      var ctx = canvas.getContext("2d");
      if (out === "jpg" || out === "jpeg") {
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      return new Promise(function (resolve, reject) {
        canvas.toBlob(
          function (b) { b ? resolve(b) : reject(new Error("변환에 실패했습니다.")); },
          mime,
          0.92
        );
      });
    });
  }

  function toCsv(rows) {
    if (!rows.length) return "";
    var headers = Object.keys(rows[0]);
    var body = rows.map(function (r) {
      return headers.map(function (h) { return r[h] || ""; }).join(",");
    });
    return [headers.join(",")].concat(body).join("\n");
  }

  function convertData(file, sourceExt, targetExt) {
    return file.text().then(function (text) {
      var rows = [];
      if (sourceExt === "json") {
        rows = JSON.parse(text);
        if (!Array.isArray(rows)) rows = [rows];
      } else {
        var sep = sourceExt === "tsv" ? "\t" : ",";
        var lines = text.trim().split(/\r?\n/);
        var headers = lines[0].split(sep).map(function (h) { return h.trim(); });
        rows = lines.slice(1).map(function (line) {
          var cols = line.split(sep);
          var row = {};
          headers.forEach(function (h, i) { row[h] = (cols[i] || "").trim(); });
          return row;
        });
      }
      if (targetExt === "json") {
        return new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
      }
      if (targetExt === "csv") {
        return new Blob([toCsv(rows)], { type: "text/csv" });
      }
      if (targetExt === "tsv") {
        return new Blob([toCsv(rows).replace(/,/g, "\t")], { type: "text/tab-separated-values" });
      }
      throw new Error("브라우저에서 " + sourceExt + " → " + targetExt + " 변환을 지원하지 않습니다.");
    });
  }

  function convertImageToPdf(file) {
    var src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js";
    return loadScript(src, function () { return w.jspdf && w.jspdf.jsPDF; })
      .then(function () {
        return loadImage(file).then(function (img) {
          var jsPDF = w.jspdf.jsPDF;
          var iw = img.naturalWidth;
          var ih = img.naturalHeight;
          var pdf = new jsPDF({ orientation: iw >= ih ? "l" : "p", unit: "px", format: [iw, ih] });
          pdf.addImage(img, "PNG", 0, 0, iw, ih);
          return pdf.output("blob");
        });
      });
  }

  function convertPdfToText(file) {
    var src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    return loadScript(src, function () { return w.pdfjsLib; })
      .then(function () {
        w.pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        return file.arrayBuffer().then(function (buf) {
          return w.pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
        });
      })
      .then(function (doc) {
        var parts = [];
        var chain = Promise.resolve();
        for (var i = 1; i <= doc.numPages; i++) {
          (function (pageNum) {
            chain = chain.then(function () {
              return doc.getPage(pageNum).then(function (page) {
                return page.getTextContent();
              }).then(function (content) {
                parts.push(content.items.map(function (it) { return it.str; }).join(" "));
              });
            });
          })(i);
        }
        return chain.then(function () {
          return new Blob([parts.join("\n\n")], { type: "text/plain;charset=utf-8" });
        });
      });
  }

  function convertInBrowser(file, targetExt) {
    var sourceExt = R.normalizeExt(file.name);
    var dst = targetExt.toLowerCase().replace(/^\./, "");

    if (!R.canConvertInBrowser(sourceExt, dst)) {
      return Promise.reject(new Error(
        "이 변환은 브라우저에서 지원하지 않습니다. convertbox.cmd CLI를 사용하세요."
      ));
    }

    var imageIn = ["png", "jpg", "jpeg", "webp", "gif", "bmp", "tiff", "tif", "ico"];
    if (["png", "jpg", "jpeg", "webp", "gif"].indexOf(dst) >= 0 && imageIn.indexOf(sourceExt) >= 0) {
      return convertImage(file, dst);
    }
    if (dst === "pdf" && imageIn.indexOf(sourceExt) >= 0) return convertImageToPdf(file);
    if (sourceExt === "pdf" && dst === "txt") return convertPdfToText(file);
    if (["csv", "json", "tsv"].indexOf(sourceExt) >= 0 && ["csv", "json", "tsv"].indexOf(dst) >= 0) {
      return convertData(file, sourceExt, dst);
    }
    return Promise.reject(new Error("브라우저 변환에 실패했습니다."));
  }

  w.CBConvert = { convertInBrowser: convertInBrowser };
})(window);
