# Boot as a browser extension

**Parked on 27 December 2026.** ZI meant something else: Boot as an extension of Zeroing itself, with a road between them. That is built (`nextFor` in `app/app.js`, `tests/test_next_ui.py`). This stays here, working, in case it is ever wanted. Not in any store.

**Where it stands (27 December 2026): it works, version 0.1.0, in `extension/`. It is not in any store.**

Press the Boot button on a product page and a small window says what the page tells you, what it leaves out and what to ask the seller. It is the same check as Boot, with the same 30 questions. The checking code is inside the extension (`check.js`, made from `worker/src` by `scripts/build-extension.mjs`), so the page is read on the shopper's computer. Nothing is sent to us. `tests/test_extension.py` loads it in a real browser and fails if anything leaves.

## Should we do it?
Yes, as a second door for people who shop on a laptop. Not as the main door. Chrome on Android phones can't add extensions, and most people in India shop on a phone. There, Share > Boot already does this job. So: Share on the phone, the button on the laptop, one engine under both.

What it can do that Boot can't: read pages that turn our server away. The shopper has already opened the page, so nobody has to fetch it.

## The problems, and what we do about each
| Problem | How bad | What we did, or will do |
|---|---|---|
| Phones can't use it | High | Keep Share > Boot first in every message. Firefox for Android takes extensions; try it later |
| "This extension can read your data on every site" frightens people, rightly | High | We ask for `activeTab` and `scripting` only. It can see one page, only when the button is pressed. Never add `<all_urls>` |
| Store rules on personal data | High | Nothing is collected, so there is nothing to disclose except that. The page address reaches us only if someone presses "Open this in Boot", without the part after the question mark |
| A page holds the shopper's own details: name, address, cart | High | Forms, address, account and cart parts are taken out before Boot reads a word. Tested with a made-up address |
| Big shopping sites change their pages often, and may not like it | Medium | We add nothing to their page, copy nothing, keep nothing. The answer sits in our own window. If a site objects, we answer the same day |
| Is it a coupon or commission trick? People have been burnt by those | Medium | No coupons, no changed links, no advertising in it. Say so on the store page, and never change it |
| The engine moves and the extension falls behind | Medium | Run the build script whenever `product.js`, `gold.js` or `gi.gen.js` change. Send an update once a month |
| A wrong answer about a brand | Medium | It says what the page shows, never what the thing is worth. Same words as Boot |
| Hindi | Medium | Not yet. Take the words from Boot's own list before launch |
| Upkeep for few users | Low | Stop if fewer than 500 people use it in a week by June 2027 |

## What only ZI can do
1. Open a Chrome Web Store developer account. It takes a Google sign-in, two-step login and a one-time fee. Edge and Firefox have their own.
2. Say yes to the store words and the three pictures.

## Before the store
- Try it on 30 real product pages, ten of them on big shopping sites, and write down every wrong line.
- Hindi. Dark mode.
- A privacy page of its own on zeroingnow.com.
- `bash tests/run_all.sh`

## Try it today on a laptop
Unzip, open `chrome://extensions`, turn on Developer mode, press Load unpacked, choose the `extension` folder. Pin the red Z. Open any product page and press it.
