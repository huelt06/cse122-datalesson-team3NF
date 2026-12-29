(() => {
  // Dùng lại thiết lập của trang chủ và áp dụng trước khi vẽ trang.
  const key = "datalesson.hue.v1.homeTheme";
  const root = document.documentElement;
  const defaultTheme = document.currentScript.dataset.defaultTheme;
  let toggle;
  function apply(dark) {
    root.classList.toggle("dark", dark);
    if (!toggle) return;
    toggle.title = dark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối";
    toggle.setAttribute("aria-label", toggle.title);
  }
  function restore() {
    try {
      apply((localStorage.getItem(key) ?? defaultTheme) === "dark");
    } catch {
      apply(root.classList.contains("dark"));
    }
  }
  restore();
  window.addEventListener("pageshow", restore);
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) restore();
  });
  document.addEventListener("DOMContentLoaded", () => {
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = "theme-toggle";
    toggle.innerHTML = `<svg class="moon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true" > <path d="M20.8 14.1A9.2 9.2 0 0 1 9.9 3.2 9.1 9.1 0 1 0 20.8 14.1Z" /> </svg> <svg class="sun" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true" > <circle cx="12" cy="12" r="4.4" /> <path d="M12 1.5v2.6m0 15.8v2.6M1.5 12h2.6m15.8 0h2.6M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" /> </svg>`;
    const search = document.getElementById("search-open");
    const account = document.getElementById("account");
    if (search) search.after(toggle);
    else if (document.body.classList.contains("visitor-layout")) {
      const narrow = matchMedia("(max-width: 1023px)");
      function placeToggle() {
        if (narrow.matches) document.querySelector("header").append(toggle);
        else account.after(toggle);
      }
      placeToggle();
      narrow.addEventListener("change", placeToggle);
    } else account.prepend(toggle);
    restore();
    toggle.onclick = () => {
      const dark = !root.classList.contains("dark");
      apply(dark);
      try {
        localStorage.setItem(key, dark ? "dark" : "light");
      } catch {
        /* Vẫn cho phép đổi màu nếu trình duyệt chặn lưu trữ. */
      }
    };
  });
})();
