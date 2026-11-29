// hub service worker: settings for the shared core (public/sw-core.js, from
// _shared/modules/pwa). Change `version` when caching rules change.

self.SW = {
  "version": "hub-v2",
  "pages": [
    "/",
    "/links",
    "/costs"
  ],
  "assets": [],
  "staticPrefixes": [
    "/_next/static/"
  ],
  "skipPrefixes": [
    "/api/",
    "/__/"
  ],
  "stripSlash": true,
  "fallback": null
};

importScripts('/sw-core.js');
