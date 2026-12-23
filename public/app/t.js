// A shared link opens the thing itself, inside the app.
location.replace("../#/t/" + encodeURIComponent(location.pathname.split("/").pop().replace(/\.html$/, "")));
