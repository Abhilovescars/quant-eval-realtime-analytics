module.exports = [
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/https [external] (https, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/http2 [external] (http2, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http2", () => require("http2"));

module.exports = mod;
}),
"[externals]/assert [external] (assert, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("assert", () => require("assert"));

module.exports = mod;
}),
"[externals]/tty [external] (tty, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tty", () => require("tty"));

module.exports = mod;
}),
"[externals]/os [external] (os, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[externals]/child_process [external] (child_process, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("child_process", () => require("child_process"));

module.exports = mod;
}),
"[externals]/net [external] (net, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),
"[externals]/tls [external] (tls, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),
"[externals]/buffer [external] (buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),
"[project]/frontend/app/pair/page.js [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>PriceChart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lightweight$2d$charts$2f$dist$2f$lightweight$2d$charts$2e$development$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/lightweight-charts/dist/lightweight-charts.development.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/axios/lib/axios.js [app-ssr] (ecmascript)");
'use client';
;
;
;
;
function PriceChart({ symbol = 'BTCUSDT', timeframe = '1s', uploadedFile = null, height = 360 }) {
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const chartRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const candleSeriesRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const volumeSeriesRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const lineSeriesRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const mountedRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(false);
    const initAttemptsRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    const socketRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const create = ()=>{
        if (!ref.current) return false;
        const width = ref.current.clientWidth || ref.current.getBoundingClientRect().width;
        if (!width || width < 10) return false;
        chartRef.current = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lightweight$2d$charts$2f$dist$2f$lightweight$2d$charts$2e$development$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createChart"])(ref.current, {
            width,
            height,
            layout: {
                backgroundColor: '#0b1220',
                textColor: '#cbd5e1'
            },
            rightPriceScale: {
                borderVisible: false,
                scaleMargins: {
                    top: 0.12,
                    bottom: 0.12
                }
            },
            leftPriceScale: {
                visible: false
            },
            timeScale: {
                timeVisible: true,
                secondsVisible: true,
                borderVisible: false
            },
            grid: {
                vertLines: {
                    color: '#1f2937'
                },
                horzLines: {
                    color: '#1f2937'
                }
            }
        });
        // Candles
        candleSeriesRef.current = chartRef.current.addCandlestickSeries({
            upColor: '#16a34a',
            downColor: '#dc2626',
            borderVisible: true,
            borderColor: '#111827',
            wickUpColor: '#16a34a',
            wickDownColor: '#dc2626'
        });
        // Volume histogram at bottom
        volumeSeriesRef.current = chartRef.current.addHistogramSeries({
            color: '#334155',
            priceFormat: {
                type: 'volume'
            },
            scaleMargins: {
                top: 0.78,
                bottom: 0
            }
        });
        // Fast tick-line (for real-time last-price)
        lineSeriesRef.current = chartRef.current.addLineSeries({
            priceLineVisible: false,
            lastValueVisible: true,
            lineWidth: 2
        });
        return true;
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let ro;
        const tryInit = ()=>{
            if (create()) {
                mountedRef.current = true;
            } else {
                initAttemptsRef.current += 1;
                if (initAttemptsRef.current < 10) {
                    setTimeout(tryInit, 200);
                } else {
                    if (ref.current) {
                        ro = new ResizeObserver(()=>{
                            if (!mountedRef.current && create()) {
                                try {
                                    ro.disconnect();
                                } catch (e) {}
                                mountedRef.current = true;
                            }
                            if (chartRef.current) {
                                try {
                                    chartRef.current.applyOptions({
                                        width: ref.current.clientWidth
                                    });
                                } catch (e) {}
                            }
                        });
                        ro.observe(ref.current);
                    }
                }
            }
        };
        tryInit();
        const ro2 = new ResizeObserver(()=>{
            try {
                if (chartRef.current) chartRef.current.applyOptions({
                    width: ref.current.clientWidth
                });
            } catch (e) {}
        });
        if (ref.current) ro2.observe(ref.current);
        return ()=>{
            try {
                ro2.disconnect();
            } catch (e) {}
            try {
                if (ro) ro.disconnect();
            } catch (e) {}
            try {
                if (chartRef.current) chartRef.current.remove();
            } catch (e) {}
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    // Load initial candles (OHLC) and keep polling for resampled candles
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        let mounted = true;
        let timer = null;
        async function loadCandles() {
            if (!mounted) return;
            if (!mountedRef.current) {
                timer = setTimeout(loadCandles, 200);
                return;
            }
            try {
                const url = uploadedFile ? `http://localhost:8000/ohlc/get?file=${encodeURIComponent(uploadedFile)}` : `http://localhost:8000/ohlc/get?symbol=${encodeURIComponent(symbol)}&timeframe=${encodeURIComponent(timeframe)}`;
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["default"].get(url);
                const data = res.data || [];
                // if data empty, we won't overwrite existing candles (so ticks fallback shows)
                if (Array.isArray(data) && data.length > 0) {
                    const candles = data.map((d)=>({
                            time: Math.floor(d.time / 1000),
                            open: Number(d.open),
                            high: Number(d.high),
                            low: Number(d.low),
                            close: Number(d.close)
                        }));
                    const vols = data.map((d)=>({
                            time: Math.floor(d.time / 1000),
                            value: Number(d.volume || 0)
                        }));
                    try {
                        candleSeriesRef.current && candleSeriesRef.current.setData(candles);
                        volumeSeriesRef.current && volumeSeriesRef.current.setData(vols);
                        chartRef.current && chartRef.current.timeScale().fitContent();
                    } catch (e) {
                    // swallow
                    }
                }
            } catch (e) {
            // ignore transient errors
            // console.warn('loadCandles err', e);
            }
            if (!mounted) return;
            const delay = timeframe === '1s' ? 1000 : timeframe === '1min' ? 5000 : 10000;
            timer = setTimeout(loadCandles, delay);
        }
        loadCandles();
        return ()=>{
            mounted = false;
            try {
                clearTimeout(timer);
            } catch (e) {}
        };
    }, [
        symbol,
        timeframe,
        uploadedFile
    ]);
    // Socket listeners: 'tick' (fast last-price) and optional 'candle' (server-side aggregated candles)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        // create a socket connection locally inside chart to receive low-latency updates
        try {
            // require inside effect so it runs on client
            const io = __turbopack_context__.r("[project]/frontend/node_modules/socket.io-client/build/cjs/index.js [app-ssr] (ecmascript)");
            const s = io('http://localhost:8000', {
                transports: [
                    'websocket'
                ]
            });
            socketRef.current = s;
            s.on('connect', ()=>{
            // console.log('chart socket connected');
            });
            // tick handler: update fast line series
            s.on('tick', (d)=>{
                try {
                    if (!d) return;
                    if (d.symbol !== symbol) return;
                    if (!lineSeriesRef.current) return;
                    const t = Math.floor(Number(d.timestamp) / 1000);
                    const p = Number(d.price);
                    // update line quickly
                    lineSeriesRef.current.update({
                        time: t,
                        value: p
                    });
                    // also optionally update the last candle's close (soft update)
                    if (candleSeriesRef.current) {
                        try {
                            // create a small synthetic candle point so the candle chart shows close movement
                            const last = {
                                time: t,
                                open: p,
                                high: p,
                                low: p,
                                close: p
                            };
                            candleSeriesRef.current.update(last);
                        } catch (e) {}
                    }
                } catch (e) {}
            });
            // candle handler: server emitted aggregated candle for symbol
            s.on('candle', (c)=>{
                try {
                    if (!c) return;
                    if (c.symbol !== symbol) return;
                    if (!candleSeriesRef.current) return;
                    const pt = {
                        time: Math.floor(Number(c.time) / 1000),
                        open: Number(c.open),
                        high: Number(c.high),
                        low: Number(c.low),
                        close: Number(c.close)
                    };
                    candleSeriesRef.current.update(pt);
                    if (volumeSeriesRef.current && typeof c.volume !== 'undefined') {
                        volumeSeriesRef.current.update({
                            time: Math.floor(Number(c.time) / 1000),
                            value: Number(c.volume)
                        });
                    }
                    try {
                        chartRef.current && chartRef.current.timeScale().fitContent();
                    } catch (e) {}
                } catch (e) {}
            });
            s.on('disconnect', ()=>{
            // console.log('chart socket disconnected');
            });
        } catch (e) {
        // If socket.io-client is not available or fails, it's fine; chart still uses HTTP polling
        // console.warn('socket init fail', e);
        }
        return ()=>{
            try {
                if (socketRef.current) {
                    socketRef.current.disconnect();
                    socketRef.current = null;
                }
            } catch (e) {}
        };
    }, [
        symbol
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: ref,
        style: {
            width: '100%',
            height
        }
    }, void 0, false, {
        fileName: "[project]/frontend/app/pair/page.js",
        lineNumber: 232,
        columnNumber: 10
    }, this);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__045d6ecb._.js.map