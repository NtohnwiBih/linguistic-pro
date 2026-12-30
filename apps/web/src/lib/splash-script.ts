/** Session flag: the splash greets a learner once per visit, not on every reload. */
export const SPLASH_SEEN_KEY = "lingi-splash-seen";

/** Plain module (no "use client") so the server layout can inline it in <head>. */
export const splashSeenScript = `try{if(sessionStorage.getItem("${SPLASH_SEEN_KEY}"))document.documentElement.setAttribute("data-splash-seen","")}catch(e){}`;
