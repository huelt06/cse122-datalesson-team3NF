(() => {
  const key = "datalesson.hue.v1.homeTheme";
  const root = document.documentElement;
  const desktop = matchMedia("(min-width: 64rem)");
  const button = document.createElement("button");
  button.type = "button";
  button.id = "theme-toggle";
  button.innerHTML = '<svg class="moon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 14.1A9.2 9.2 0 0 1 9.9 3.2 9.1 9.1 0 1 0 20.8 14.1Z"/></svg><svg class="sun" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.4"/><path d="M12 1.5v2.6m0 15.8v2.6M1.5 12h2.6m15.8 0h2.6M4.6 4.6l1.8 1.8m11.2 11.2 1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/></svg>';

  function apply(dark) {
    root.classList.toggle("dark", dark);
    button.title = dark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối";
    button.setAttribute("aria-label", button.title);
  }

  function restore() {
    try {
      apply(localStorage.getItem(key) === "dark");
    } catch {
      apply(root.classList.contains("dark"));
    }
  }

  function placeButton() {
    const sidebar = document.getElementById("sidebar");
    const account = document.getElementById("teacher-account");
    const mobileHeader = document.querySelector(".teacher-mobile-header");
    if (sidebar && account && desktop.matches) account.before(button);
    else if (mobileHeader) mobileHeader.querySelector("#menu-open").before(button);
    else if (sidebar && desktop.matches) sidebar.lastElementChild.before(button);
    else document.querySelector("body header")?.append(button);
  }

  button.onclick = () => {
    const dark = !root.classList.contains("dark");
    apply(dark);
    try {
      localStorage.setItem(key, dark ? "dark" : "light");
    } catch {}
  };

  restore();
  document.addEventListener("DOMContentLoaded", placeButton);
  desktop.addEventListener("change", placeButton);
  window.addEventListener("pageshow", restore);
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) restore();
  });
})();
