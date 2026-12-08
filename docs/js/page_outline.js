(() => {
  const main = document.querySelector("main[data-page-outline]");
  const siteNav = document.querySelector(".site-nav");
  if (!main || !siteNav) return;

  const selected = main.dataset.pageOutline === "selected";
  const selector = selected
    ? ":scope > section[data-outline-entry][id]"
    : ":scope > section > h2[id], h3[data-outline-entry][id]";
  const entries = Array.from(main.querySelectorAll(selector), target => ({
    target,
    heading: selected ? target.querySelector(":scope > h2") : target,
    links: []
  })).filter(entry => entry.heading);
  if (!entries.length) return;

  const tooltip = document.createElement("div");
  tooltip.id = "page-outline-tooltip";
  tooltip.className = "page-outline-tooltip";
  tooltip.setAttribute("role", "tooltip");
  tooltip.hidden = true;

  let tooltipLink;
  let hideTimer;

  function hideTooltip() {
    clearTimeout(hideTimer);
    tooltipLink?.removeAttribute("aria-describedby");
    tooltipLink = undefined;
    tooltip.hidden = true;
  }

  function placeTooltip() {
    if (!tooltipLink) return;
    const label = tooltipLink.firstElementChild;
    const bounds = tooltipLink.getBoundingClientRect();
    const rail = tooltipLink.closest(".page-outline-rail").getBoundingClientRect();
    if (!label.clientWidth || label.scrollWidth <= label.clientWidth ||
        bounds.top < rail.top || bounds.bottom > rail.bottom) {
      hideTooltip();
      return;
    }

    const width = tooltip.offsetWidth;
    const height = tooltip.offsetHeight;
    tooltip.style.left = `${Math.max(8, bounds.left - width - 6)}px`;
    tooltip.style.top = `${Math.max(8, Math.min(bounds.top, innerHeight - height - 8))}px`;
  }

  function showTooltip(link) {
    const label = link.firstElementChild;
    hideTooltip();
    if (label.scrollWidth <= label.clientWidth) return;
    tooltipLink = link;
    tooltip.textContent = label.textContent;
    tooltip.hidden = false;
    link.setAttribute("aria-describedby", tooltip.id);
    placeTooltip();
  }

  function scheduleTooltipClose() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideTooltip, 150);
  }

  tooltip.addEventListener("pointerenter", () => clearTimeout(hideTimer));
  tooltip.addEventListener("pointerleave", () => {
    if (document.activeElement !== tooltipLink) scheduleTooltipClose();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && tooltipLink) hideTooltip();
  });

  function navigation(disclosure) {
    const nav = document.createElement("nav");
    nav.setAttribute("aria-label", "On this page");
    const list = document.createElement("ul");
    list.className = "page-outline-list";
    nav.append(list);

    let parentItem;
    for (const {target, heading, links} of entries) {
      const item = document.createElement("li");
      if (heading.tagName === "H3" && parentItem) {
        let sublist = parentItem.querySelector("ul");
        if (!sublist) {
          sublist = document.createElement("ul");
          parentItem.append(sublist);
        }
        sublist.append(item);
      } else {
        list.append(item);
        parentItem = item;
      }

      const link = document.createElement("a");
      link.href = `#${encodeURIComponent(target.id)}`;
      const label = document.createElement("span");
      label.className = "page-outline-label";
      label.textContent = heading.textContent.trim();
      link.append(label);
      item.append(link);
      links.push(link);
      target.tabIndex = -1;

      link.addEventListener("click", event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        hideTooltip();
        if (disclosure) disclosure.open = false;
        // Let the browser update history and scroll to the fragment.
        requestAnimationFrame(() => target.focus({preventScroll: true}));
      });

      if (!disclosure) {
        link.addEventListener("pointerenter", () => showTooltip(link));
        link.addEventListener("pointerleave", () => {
          if (document.activeElement !== link) scheduleTooltipClose();
        });
        link.addEventListener("focus", () => showTooltip(link));
        link.addEventListener("blur", () => {
          if (!link.matches(":hover") && !tooltip.matches(":hover")) scheduleTooltipClose();
        });
      }
    }
    return nav;
  }

  const compact = document.createElement("details");
  compact.className = "page-outline-compact";
  const summary = document.createElement("summary");
  summary.textContent = "On this page";
  compact.append(summary, navigation(compact));

  const rail = document.createElement("aside");
  rail.className = "page-outline-rail";
  const title = document.createElement("p");
  title.className = "page-outline-title";
  title.textContent = "On this page";
  rail.append(title, navigation());
  rail.addEventListener("scroll", placeTooltip, {passive: true});

  const layout = document.createElement("div");
  layout.className = "page-outline-layout";
  main.before(layout);
  layout.append(rail, main);
  main.querySelector(":scope > section")?.before(compact);
  document.body.append(tooltip);

  let active;
  let frame;
  let readingLine;
  let observedHeight;
  let observer;

  function updateActive() {
    frame = undefined;
    const height = siteNav.offsetHeight;
    const line = height + 24;
    if (line !== readingLine || innerHeight !== observedHeight) {
      readingLine = line;
      observedHeight = innerHeight;
      layout.style.setProperty("--page-nav-height", `${height}px`);
      observer?.disconnect();
      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(scheduleUpdate, {
          rootMargin: `-${line}px 0px -${Math.max(0, innerHeight - line - 1)}px 0px`
        });
        entries.forEach(entry => observer.observe(entry.target));
      }
    }

    let current = entries[0];
    for (const entry of entries) {
      if (entry.target.getBoundingClientRect().top > readingLine) break;
      current = entry;
    }
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      current = entries.at(-1);
    }
    if (current !== active) {
      active?.links.forEach(link => link.removeAttribute("aria-current"));
      current.links.forEach(link => link.setAttribute("aria-current", "location"));
      active = current;
    }
    placeTooltip();
  }

  function scheduleUpdate() {
    if (frame === undefined) frame = requestAnimationFrame(updateActive);
  }

  // A direct fragment can land before charts above it have finished sizing.
  // Keep the arrival aligned through those layout changes until the reader acts.
  const initialHash = location.hash;
  const initialTarget = entries.find(({target}) =>
    `#${encodeURIComponent(target.id)}` === initialHash)?.target;
  const arrival = new AbortController();
  if (initialTarget) {
    for (const event of ["pointerdown", "wheel", "touchstart", "keydown", "hashchange"]) {
      window.addEventListener(event, () => arrival.abort(), {passive: true, signal: arrival.signal});
    }
  }

  function alignArrival() {
    if (!initialTarget || arrival.signal.aborted) return;
    const top = initialTarget.getBoundingClientRect().top;
    if (Math.abs(top - siteNav.offsetHeight - 16) > 2) {
      initialTarget.scrollIntoView({behavior: "instant"});
    }
  }

  window.addEventListener("scroll", scheduleUpdate, {passive: true});
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("hashchange", scheduleUpdate);
  if ("ResizeObserver" in window) {
    const resize = new ResizeObserver(() => {
      scheduleUpdate();
      if (initialTarget && !arrival.signal.aborted) requestAnimationFrame(alignArrival);
    });
    resize.observe(siteNav);
    resize.observe(main);
  }
  updateActive();
  requestAnimationFrame(alignArrival);
})();
