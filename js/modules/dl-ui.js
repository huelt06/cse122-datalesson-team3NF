/* =========================================================
   DataLesson (CSE122) — Tiện ích giao diện dùng chung
   Tệp: js/modules/dl-ui.js (SV3 — TASK-16)
   - Mở/đóng modal: khóa cuộn nền, giữ focus trong hộp thoại (focus trap)
   - Đóng bằng Escape / nút × / bấm ra ngoài; trả focus về nút đã mở
   - Hộp thoại xác nhận dạng Promise (dùng cho thao tác nguy hiểm)
   ========================================================= */

(() => {
  "use strict";

  const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
  ].join(", ");

  // Ngăn xếp các modal đang mở (hỗ trợ modal chồng lên hộp thoại xác nhận)
  const stack = [];
  let confirmSeq = 0;

  function getFocusable(root) {
    return [...root.querySelectorAll(FOCUSABLE_SELECTOR)].filter(
      (el) => !el.hasAttribute("hidden") && el.getClientRects().length > 0
    );
  }

  function isOpen(modalEl) {
    return !!modalEl && stack.some((entry) => entry.el === modalEl);
  }

  function bindStaticClose(modalEl) {
    if (modalEl.dataset.dlUiBound === "1") return;
    modalEl.dataset.dlUiBound = "1";
    modalEl.addEventListener("click", (e) => {
      const closer = e.target.closest("[data-modal-close]");
      if (closer && modalEl.contains(closer)) close(modalEl, "button");
    });
  }

  // ---------- 1. Mở / đóng modal ----------
  function open(modalEl, { onClose = null, initialFocus = null } = {}) {
    if (!modalEl || isOpen(modalEl)) return;

    if (!modalEl.hasAttribute("tabindex")) modalEl.setAttribute("tabindex", "-1");
    bindStaticClose(modalEl);

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const entry = { el: modalEl, opener, onClose, downOnBackdrop: false };

    entry.keyHandler = (e) => {
      if (stack[stack.length - 1] !== entry) return;

      if (e.key === "Escape") {
        e.preventDefault();
        close(modalEl, "escape");
        return;
      }
      if (e.key !== "Tab") return;

      const items = getFocusable(modalEl);
      if (!items.length) {
        e.preventDefault();
        modalEl.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const activeInside = modalEl.contains(document.activeElement);

      if (e.shiftKey && (!activeInside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!activeInside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };

    // Chỉ đóng khi bấm xuống và nhả chuột đều ở lớp nền (tránh bôi đen chữ trong modal)
    entry.downHandler = (e) => {
      entry.downOnBackdrop = e.target === modalEl;
    };
    entry.clickHandler = (e) => {
      if (e.target === modalEl && entry.downOnBackdrop) close(modalEl, "backdrop");
    };

    modalEl.hidden = false;
    document.body.classList.add("has-modal");
    stack.push(entry);

    document.addEventListener("keydown", entry.keyHandler, true);
    modalEl.addEventListener("mousedown", entry.downHandler);
    modalEl.addEventListener("click", entry.clickHandler);

    const target =
      (typeof initialFocus === "string" ? modalEl.querySelector(initialFocus) : initialFocus) ||
      getFocusable(modalEl)[0] ||
      modalEl;
    window.requestAnimationFrame(() => {
      try {
        target.focus();
      } catch {
        /* Bỏ qua nếu phần tử không focus được */
      }
    });
  }

  function close(modalEl, reason = "api") {
    const index = stack.findIndex((entry) => entry.el === modalEl);
    if (index < 0) {
      if (modalEl) modalEl.hidden = true;
      return;
    }

    const [entry] = stack.splice(index, 1);
    document.removeEventListener("keydown", entry.keyHandler, true);
    modalEl.removeEventListener("mousedown", entry.downHandler);
    modalEl.removeEventListener("click", entry.clickHandler);
    modalEl.hidden = true;

    if (!stack.length) document.body.classList.remove("has-modal");

    if (typeof entry.onClose === "function") entry.onClose(reason);

    const opener = entry.opener;
    if (!stack.length && opener && document.contains(opener) && typeof opener.focus === "function") {
      window.setTimeout(() => {
        if (!stack.length) opener.focus();
      }, 0);
    }
  }

  function closeAll() {
    stack.slice().reverse().forEach((entry) => close(entry.el, "api"));
  }

  // ---------- 2. Hộp thoại xác nhận (Promise<boolean>) ----------
  function confirm({
    title = "Xác nhận thao tác",
    message = "",
    confirmLabel = "Xác nhận",
    cancelLabel = "Hủy",
    tone = "primary"
  } = {}) {
    return new Promise((resolve) => {
      confirmSeq += 1;
      const titleId = `dl-confirm-title-${confirmSeq}`;
      const descId = `dl-confirm-desc-${confirmSeq}`;

      const backdrop = document.createElement("div");
      backdrop.className = "modal-backdrop";

      const dialog = document.createElement("div");
      dialog.className = "modal modal--sm";
      dialog.setAttribute("role", "alertdialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.setAttribute("aria-labelledby", titleId);
      dialog.setAttribute("aria-describedby", descId);

      const header = document.createElement("div");
      header.className = "modal-header";

      const titleEl = document.createElement("h2");
      titleEl.className = "modal-title";
      titleEl.id = titleId;
      titleEl.textContent = title;

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "modal-close";
      closeBtn.setAttribute("aria-label", "Đóng hộp thoại");
      closeBtn.setAttribute("data-modal-close", "");
      closeBtn.textContent = "×";

      header.append(titleEl, closeBtn);

      const body = document.createElement("div");
      body.className = "modal-body";
      const desc = document.createElement("p");
      desc.id = descId;
      desc.className = "mb-0";
      desc.textContent = message;
      body.appendChild(desc);

      const footer = document.createElement("div");
      footer.className = "modal-footer";

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "btn btn-outline";
      cancelBtn.setAttribute("data-confirm-cancel", "");
      cancelBtn.textContent = cancelLabel;

      const okBtn = document.createElement("button");
      okBtn.type = "button";
      okBtn.className = tone === "danger" ? "btn btn-danger" : "btn btn-primary";
      okBtn.setAttribute("data-confirm-ok", "");
      okBtn.textContent = confirmLabel;

      footer.append(cancelBtn, okBtn);
      dialog.append(header, body, footer);
      backdrop.appendChild(dialog);
      document.body.appendChild(backdrop);

      let settled = false;
      const settle = (value) => {
        if (settled) return;
        settled = true;
        if (isOpen(backdrop)) close(backdrop, "done");
        backdrop.remove();
        resolve(value);
      };

      cancelBtn.addEventListener("click", () => settle(false));
      okBtn.addEventListener("click", () => settle(true));
      closeBtn.addEventListener("click", () => settle(false));
      // Bấm nền hoặc Escape đều coi như Hủy
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) settle(false);
      });

      open(backdrop, {
        initialFocus: cancelBtn,
        onClose: (reason) => {
          if (reason === "escape" || reason === "backdrop" || reason === "button") settle(false);
        }
      });
    });
  }

  window.DLUI = {
    open,
    close,
    closeAll,
    isOpen,
    confirm
  };
})();
