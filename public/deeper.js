// One sari, layer by layer: the picture moves closer to whatever is being talked about. Without this file the page still reads from top to bottom.
(() => {
  const box = document.querySelector(".dp"), im = box?.querySelector(".dp-pic img"), all = [...(box?.querySelectorAll(".dp-l") || [])]; if (!im || !all.length) return;
  im.addEventListener("error", () => { if (im.dataset.spare) { im.src = im.dataset.spare; delete im.dataset.spare; } }); if (im.complete && !im.naturalWidth) im.dispatchEvent(new Event("error"));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches; box.classList.add("live");
  const go = (l) => {
    const n = all.indexOf(l); for (const x of all) x.classList.toggle("on", x === l);
    box.classList.toggle("last", l.classList.contains("dark")); box.style.setProperty("--d", n / (all.length - 1));
    if (!still) { im.style.transformOrigin = `${l.dataset.x}% ${l.dataset.y}%`; im.style.transform = `scale(${l.dataset.z})`; }
  };
  if (!("IntersectionObserver" in window)) return;
  const see = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) go(e.target); }, { rootMargin: "-55% 0px -35% 0px" }); for (const l of all) see.observe(l);
})();
