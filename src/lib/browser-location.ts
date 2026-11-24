export function subscribeToLocation(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener("researchpx:location", onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("researchpx:location", onChange);
  };
}

export function locationSearch() {
  return window.location.search;
}

export function locationSearchServer() {
  return "";
}

export function replaceSearch(mutate: (params: URLSearchParams) => void) {
  const params = new URLSearchParams(window.location.search);
  mutate(params);
  const search = params.toString();
  const url = search ? `${window.location.pathname}?${search}` : window.location.pathname;
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event("researchpx:location"));
}
