(function () {
  var I = window.CBIcons;
  var R = window.CBRegistry;
  var Convert = window.CBConvert;
  var FormatsUI = window.CBFormatsUI;
  var CustomDropdown = window.CustomDropdown;

  var dropZone = document.getElementById("drop-zone");
  var fileInput = document.getElementById("file-input");
  var dropEmpty = document.getElementById("drop-empty");
  var dropPlaceholderIcon = document.getElementById("drop-placeholder-icon");
  var brandMark = document.getElementById("brand-mark");
  var fileCard = document.getElementById("file-card");
  var fileCardIcon = document.getElementById("file-card-icon");
  var fileCardName = document.getElementById("file-card-name");
  var fileCardSize = document.getElementById("file-card-size");
  var fileClear = document.getElementById("file-clear");
  var convertBtn = document.getElementById("convert-btn");
  var statusEl = document.getElementById("status");
  var formatsModal = document.getElementById("formats-modal");
  var formatsModalBody = document.getElementById("formats-modal-body");
  var progressBlock = document.getElementById("progress-block");
  var progressFill = document.getElementById("progress-fill");
  var progressText = document.getElementById("progress-text");
  var progressBar = document.getElementById("progress-bar");
  var targetPreview = document.getElementById("target-preview");
  var targetPreviewBody = document.getElementById("target-preview-body");

  var formatDropdown = new CustomDropdown(document.getElementById("format-dropdown"));
  var selectedFile = null;
  var progressTimer = null;

  brandMark.innerHTML = I.iconSvg("box", 32);
  dropPlaceholderIcon.innerHTML = I.iconSvg("file", 56);
  formatsModalBody.innerHTML = FormatsUI.renderFormatsHtml();

  document.getElementById("scroll-top").addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("convert").scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("brand-home").addEventListener("click", function (e) {
    e.preventDefault();
    document.getElementById("convert").scrollIntoView({ behavior: "smooth" });
  });

  function extFromName(name) {
    var i = name.lastIndexOf(".");
    return i >= 0 ? name.slice(i + 1).toLowerCase() : "";
  }

  function setStatus(msg, type) {
    statusEl.textContent = msg;
    statusEl.className = "status" + (type ? " " + type : "");
  }

  function setProgress(pct, label) {
    var value = Math.min(100, Math.max(0, Math.round(pct)));
    progressFill.style.width = value + "%";
    progressText.textContent = label || value + "%";
    progressBar.setAttribute("aria-valuenow", String(value));
  }

  function showProgress(show) {
    progressBlock.classList.toggle("hidden", !show);
    progressBlock.hidden = !show;
    if (!show) {
      setProgress(0, "");
      if (progressTimer) {
        clearInterval(progressTimer);
        progressTimer = null;
      }
    }
  }

  function updateTargetPreview(ext) {
    if (!ext) {
      targetPreview.classList.add("hidden");
      targetPreview.hidden = true;
      targetPreviewBody.innerHTML = "";
      return;
    }
    targetPreview.classList.remove("hidden");
    targetPreview.hidden = false;
    var src = selectedFile ? R.normalizeExt(selectedFile.name) : "";
    var cliNote = R.needsCli(src, ext) ? '<small class="cli-tag">CLI 전용</small>' : "";
    targetPreviewBody.innerHTML =
      I.iconSvg(ext, 40) +
      '<span class="format-end-text"><strong>' + I.formatBadge(ext) + "</strong>" +
      "<small>" + I.metaOf(ext).label + "</small>" + cliNote + "</span>";
  }

  function openFormatsModal() {
    formatsModal.classList.add("is-open");
    formatsModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeFormatsModal() {
    formatsModal.classList.remove("is-open");
    formatsModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  document.querySelectorAll("[data-open-formats]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      openFormatsModal();
    });
  });
  formatsModal.querySelectorAll("[data-close-modal]").forEach(function (el) {
    el.addEventListener("click", closeFormatsModal);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && formatsModal.classList.contains("is-open")) closeFormatsModal();
  });

  function showFileCard(file) {
    dropEmpty.classList.add("hidden");
    fileCard.classList.remove("hidden");
    fileCard.hidden = false;
    fileCardIcon.innerHTML = I.iconSvg(extFromName(file.name), 56);
    fileCardName.textContent = file.name;
    fileCardSize.textContent = I.formatSize(file.size);
  }

  function clearFile() {
    selectedFile = null;
    fileInput.value = "";
    fileCard.classList.add("hidden");
    fileCard.hidden = true;
    dropEmpty.classList.remove("hidden");
    formatDropdown.setDisabled(true);
    formatDropdown.setOptions([], "파일을 먼저 선택하세요");
    formatDropdown.setLabel("파일을 먼저 선택하세요");
    convertBtn.disabled = true;
    updateTargetPreview(null);
    setStatus("", "");
    showProgress(false);
  }

  function loadTargets(ext) {
    var normalized = R.normalizeExt("x." + ext);
    var targets = R.targetsForSource(normalized);
    formatDropdown.setDisabled(true);
    convertBtn.disabled = true;
    updateTargetPreview(null);

    if (!targets.length) {
      formatDropdown.setOptions([], "지원하지 않는 형식입니다");
      formatDropdown.setLabel("지원하지 않는 형식입니다");
      return;
    }

    var items = targets.map(function (t) {
      return {
        value: t,
        label: I.formatBadge(t),
        hint: I.metaOf(t).label + (R.needsCli(normalized, t) ? " · CLI" : " · 브라우저"),
        iconHtml: I.iconSvg(t, 28),
      };
    });

    formatDropdown.setOptions(items, "형식을 선택하세요");
    formatDropdown.setDisabled(false);
    formatDropdown.onChange = function (val) {
      updateTargetPreview(val || null);
      convertBtn.disabled = !val;
      if (val && !R.canConvertInBrowser(normalized, val)) {
        setStatus("이 형식은 CLI(convertbox.cmd)에서 변환할 수 있습니다.", "");
      } else {
        setStatus("", "");
      }
    };
  }

  function onFileChosen(file) {
    if (!file) return;
    selectedFile = file;
    setStatus("", "");
    showProgress(false);
    updateTargetPreview(null);
    var ext = extFromName(file.name);
    if (!ext) {
      setStatus("확장자가 없는 파일입니다.", "error");
      return;
    }
    showFileCard(file);
    loadTargets(ext);
  }

  function runConvert() {
    var targetExt = formatDropdown.getValue();
    if (!selectedFile || !targetExt) return;
    var sourceExt = R.normalizeExt(selectedFile.name);

    convertBtn.disabled = true;
    formatDropdown.setDisabled(true);
    setStatus("", "");
    showProgress(true);
    setProgress(10, "변환 준비 중…");

    if (!R.canConvertInBrowser(sourceExt, targetExt)) {
      setStatus("이 변환은 convertbox.cmd convert 파일 -t 형식 을 사용하세요.", "error");
      showProgress(false);
      formatDropdown.setDisabled(false);
      convertBtn.disabled = false;
      return;
    }

    setProgress(40, "브라우저에서 변환 중…");
    progressTimer = setInterval(function () {
      var cur = parseInt(progressBar.getAttribute("aria-valuenow"), 10) || 40;
      if (cur < 88) setProgress(cur + 3, "브라우저에서 변환 중…");
    }, 200);

    Convert.convertInBrowser(selectedFile, targetExt)
      .then(function (blob) {
        if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
        setProgress(100, "완료");
        var stem = selectedFile.name.replace(/\.[^.]+$/, "");
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = stem + "." + targetExt;
        a.click();
        URL.revokeObjectURL(url);
        setStatus("다운로드가 시작되었습니다. (서버 전송 없음)", "success");
      })
      .catch(function (err) {
        setStatus(err.message || "변환에 실패했습니다.", "error");
      })
      .finally(function () {
        setTimeout(function () { showProgress(false); }, 600);
        formatDropdown.setDisabled(!selectedFile);
        convertBtn.disabled = !formatDropdown.getValue();
      });
  }

  dropZone.addEventListener("click", function (e) {
    if (e.target.closest(".file-card-remove")) return;
    fileInput.click();
  });
  fileInput.addEventListener("change", function () { onFileChosen(fileInput.files[0]); });
  fileClear.addEventListener("click", function (e) {
    e.stopPropagation();
    clearFile();
  });
  convertBtn.addEventListener("click", runConvert);

  var dragDepth = 0;
  function hasFiles(dt) {
    return dt && Array.prototype.indexOf.call(dt.types, "Files") >= 0;
  }
  function setDragActive(active) { dropZone.classList.toggle("dragover", active); }

  dropZone.addEventListener("dragenter", function (e) {
    if (!hasFiles(e.dataTransfer)) return;
    e.preventDefault();
    e.stopPropagation();
    dragDepth++;
    setDragActive(true);
  });
  dropZone.addEventListener("dragleave", function (e) {
    if (!hasFiles(e.dataTransfer)) return;
    e.preventDefault();
    e.stopPropagation();
    dragDepth--;
    if (dragDepth <= 0) { dragDepth = 0; setDragActive(false); }
  });
  dropZone.addEventListener("dragover", function (e) {
    if (!hasFiles(e.dataTransfer)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
    setDragActive(true);
  });
  dropZone.addEventListener("drop", function (e) {
    if (!hasFiles(e.dataTransfer)) return;
    e.preventDefault();
    e.stopPropagation();
    dragDepth = 0;
    setDragActive(false);
    if (e.dataTransfer.files[0]) onFileChosen(e.dataTransfer.files[0]);
  });
  window.addEventListener("dragover", function (e) {
    if (hasFiles(e.dataTransfer)) e.preventDefault();
  });
  window.addEventListener("drop", function (e) {
    if (!e.target.closest("#drop-zone") && hasFiles(e.dataTransfer)) e.preventDefault();
  });
})();
