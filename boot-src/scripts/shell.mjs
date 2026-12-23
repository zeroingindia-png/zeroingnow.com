// One header, one tab bar and one photo opening for every page that stands on its own (guides, brands, creators, how).
import { readFileSync } from "node:fs";
const home = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const mark = home.match(/<a class="zmark"[\s\S]*?<\/a>/)[0];
const svg = (t) => home.match(new RegExp(`data-tab="${t}"[^>]*>(<svg[\\s\\S]*?</svg>)`))[1];
export const top = (up, extra = "") => `<header class="top"><a class="mark" href="${up}#find" aria-label="Boot, home">boot<i></i></a>${extra}${mark}</header>`;
export const tabs = (up, on = "") => `<nav class="tabs" aria-label="Sections"><div>${[["find", "Shop"], ["product", "Check"], ["check", "My brand"], ["more", "You"]].map(([t, n]) => `<a href="${up}#${t}"${t === on ? ' class="on"' : ""}>${svg(t)}${n}</a>`).join("")}</div></nav>`;
export const hero = (up, n, h1, lede) => `<div class="hero" style="--ph:url(${up}hero/h${n}.webp);--fy:${[42, 40, 7, 1, 62, 48][n] ?? 50}%"><h1>${h1}</h1><p>${lede}</p></div>`;
