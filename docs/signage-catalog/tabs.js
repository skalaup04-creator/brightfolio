/* Progressive enhancement: all sign types remain readable without JavaScript. */
(() => {
  const list = document.querySelector("[data-signage-tabs]");
  if (!list) return;
  const tabs = Array.from(list.querySelectorAll("[data-tab]"));
  const panels = tabs.map((tab) => document.getElementById(tab.dataset.tab));
  if (!tabs.length || panels.some((panel) => !panel)) return;
  list.setAttribute("role", "tablist");
  tabs.forEach((tab, i) => {
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panels[i].id);
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", tab.id);
    panels[i].tabIndex = 0;
  });
  function select(index, updateHash = false, focus = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (updateHash && location.hash !== "#" + panels[index].id)
      history.pushState(null, "", "#" + panels[index].id);
    if (focus) tabs[index].focus({ preventScroll: true });
    if (updateHash) panels[index].scrollIntoView({ block: "start", behavior: "instant" });
    const tab = tabs[index];
    // Horizontal scroll only; don't move the page or sticky header.
    const bounds = list.getBoundingClientRect();
    const rect = tab.getBoundingClientRect();
    if (rect.left < bounds.left) list.scrollLeft += rect.left - bounds.left - 8;
    if (rect.right > bounds.right) list.scrollLeft += rect.right - bounds.right + 8;
  }
  function fromHash() {
    const index = panels.findIndex((panel) => "#" + panel.id === location.hash);
    if (index >= 0) select(index);
    else if (!tabs.some((tab) => tab.getAttribute("aria-selected") === "true")) select(0);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(index, true);
    });
    tab.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else if (event.key === " ") next = index;
      else return;
      event.preventDefault();
      select(next, true, true);
    });
  });
  fromHash();
  window.addEventListener("hashchange", fromHash);
  window.addEventListener("popstate", fromHash);
})();
