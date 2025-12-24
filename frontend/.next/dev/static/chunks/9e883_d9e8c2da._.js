(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/frontend/node_modules/react-plotly.js/react-plotly.js [app-client] (ecmascript, next/dynamic entry, async loader)", ((__turbopack_context__) => {

__turbopack_context__.v((parentImport) => {
    return Promise.all([
  "static/chunks/9e883_plotly_js_dist_plotly_a9998667.js",
  "static/chunks/9e883_385e3f28._.js",
  "static/chunks/9e883_react-plotly_js_react-plotly_d38851f1.js"
].map((chunk) => __turbopack_context__.l(chunk))).then(() => {
        return parentImport("[project]/frontend/node_modules/react-plotly.js/react-plotly.js [app-client] (ecmascript, next/dynamic entry)");
    });
});
}),
"[project]/frontend/node_modules/react-toastify/dist/react-toastify.esm.mjs [app-client] (ecmascript, async loader)", ((__turbopack_context__) => {

__turbopack_context__.v((parentImport) => {
    return Promise.resolve().then(() => {
        return parentImport("[project]/frontend/node_modules/react-toastify/dist/react-toastify.esm.mjs [app-client] (ecmascript)");
    });
});
}),
"[project]/frontend/node_modules/react-toastify/dist/ReactToastify.css [app-client] (css, async loader)", ((__turbopack_context__) => {

__turbopack_context__.v((parentImport) => {
    return Promise.all([
  {
    "path": "static/chunks/9e883_react-toastify_dist_ReactToastify_d5c54331.css",
    "included": [
      "[project]/frontend/node_modules/react-toastify/dist/ReactToastify.css [app-client] (css)"
    ]
  },
  "static/chunks/9e883_react-toastify_dist_ReactToastify_css_e0468075._.js"
].map((chunk) => __turbopack_context__.l(chunk))).then(() => {});
});
}),
]);