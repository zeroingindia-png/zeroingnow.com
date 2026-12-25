// The score on the maker's own page: read as it stands, scaled to five, and dropped when it isn't clear.
import assert from "node:assert/strict"; import { voices } from "../worker/src/pictures.js";
assert.deepEqual(voices({ aggregateRating: { ratingValue: "4.8", reviewCount: "1,444" } }), [4.8, 1444]);
assert.deepEqual(voices({ aggregateRating: { ratingValue: 92, bestRating: 100, ratingCount: 50 } }), [4.6, 50]);
assert.deepEqual(voices({ hasVariant: [{ aggregateRating: { ratingValue: 4.25, reviewCount: 8 } }] }), [4.3, 8]);
assert.equal(voices({ aggregateRating: { ratingValue: 5, reviewCount: 2 } }), null, "two reviews are not a score");
assert.equal(voices({ aggregateRating: { ratingValue: 0, reviewCount: 900 } }), null);
assert.deepEqual(voices({}, `<div class="jdgm-widget jdgm-prev-badge" data-average-rating="4.46" data-number-of-reviews='50'>`), [4.5, 50]);
assert.deepEqual(voices(null, `<span class="loox-rating" data-id="1" data-rating="4.9" data-raters="120"></span>`), [4.9, 120]);
assert.equal(voices(null, "<p>4.9 out of 5 from 120</p>"), null, "loose words are not read");
console.log("voices: ok");
