// A shared link opens the thing itself, inside the app. ?r=12 is a review someone wants you to read.
const r = new URLSearchParams(location.search).get("r");
location.replace("../#/t/" + encodeURIComponent(location.pathname.split("/").pop().replace(/\.html$/, "")) + (/^\d+$/.test(r || "") ? "?r=" + r : ""));
