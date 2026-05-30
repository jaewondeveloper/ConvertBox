(function (w) {
  function CustomDropdown(root) {
    this.root = root;
    this.trigger = root.querySelector("[data-dropdown-trigger]");
    this.panel = root.querySelector("[data-dropdown-panel]");
    this.labelEl = root.querySelector("[data-dropdown-label]");
    this.hiddenInput = root.querySelector("[data-dropdown-value]");
    this.value = "";
    this.onChange = null;
    var self = this;
    this.trigger.addEventListener("click", function () { self.toggle(); });
    document.addEventListener("click", function (e) {
      if (!self.root.contains(e.target)) self.close();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") self.close();
    });
  }

  CustomDropdown.prototype.setDisabled = function (disabled) {
    this.trigger.disabled = disabled;
    if (disabled) this.close();
  };

  CustomDropdown.prototype.setLabel = function (text) {
    this.labelEl.textContent = text;
  };

  CustomDropdown.prototype.setOptions = function (items, placeholder) {
    placeholder = placeholder || "형식을 선택하세요";
    this.panel.innerHTML = "";
    this.value = "";
    this.hiddenInput.value = "";
    var self = this;

    var empty = document.createElement("button");
    empty.type = "button";
    empty.className = "dropdown-option is-placeholder";
    empty.textContent = placeholder;
    empty.addEventListener("click", function () { self.select("", placeholder); });
    this.panel.appendChild(empty);

    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dropdown-option";
      btn.innerHTML =
        (item.iconHtml || "") +
        '<span class="dropdown-option-text"><strong>' + item.label + "</strong>" +
        (item.hint ? "<small>" + item.hint + "</small>" : "") +
        "</span>";
      btn.addEventListener("click", function () {
        self.select(item.value, item.label);
      });
      self.panel.appendChild(btn);
    });
  };

  CustomDropdown.prototype.select = function (value, label) {
    this.value = value;
    this.hiddenInput.value = value;
    this.setLabel(label || "형식을 선택하세요");
    this.close();
    if (this.onChange) this.onChange(value);
  };

  CustomDropdown.prototype.toggle = function () {
    if (this.trigger.disabled) return;
    var open = this.root.classList.toggle("is-open");
    this.trigger.setAttribute("aria-expanded", String(open));
    this.panel.hidden = !open;
  };

  CustomDropdown.prototype.close = function () {
    this.root.classList.remove("is-open");
    this.trigger.setAttribute("aria-expanded", "false");
    this.panel.hidden = true;
  };

  CustomDropdown.prototype.getValue = function () {
    return this.value;
  };

  w.CustomDropdown = CustomDropdown;
})(window);
