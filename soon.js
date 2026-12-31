var n={pricing:"Pricing",enterprise:"Enterprise",login:"Log in",how:"How it works",included:"What’s included",templates:"Templates",payments:"Payments",delivery:"Delivery"}[new URLSearchParams(location.search).get("page")];
var title=n?t("{page} isn’t built yet.",{page:t(n)}):t("This page isn’t built yet.");
document.getElementById("t").textContent=title;document.title=(n?t(n)+" | ":"")+"WebForge";
