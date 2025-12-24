(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/frontend/app/pair/page.js [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>PriceChart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lightweight$2d$charts$2f$dist$2f$lightweight$2d$charts$2e$development$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/lightweight-charts/dist/lightweight-charts.development.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/frontend/node_modules/axios/lib/axios.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
function PriceChart({ symbol = 'BTCUSDT', timeframe = '1s', uploadedFile = null, height = 360 }) {
    _s();
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const chartRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const candleSeriesRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const volumeSeriesRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const lineSeriesRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const mountedRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(false);
    const initAttemptsRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(0);
    const socketRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const create = ()=>{
        if (!ref.current) return false;
        const width = ref.current.clientWidth || ref.current.getBoundingClientRect().width;
        if (!width || width < 10) return false;
        chartRef.current = (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$lightweight$2d$charts$2f$dist$2f$lightweight$2d$charts$2e$development$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createChart"])(ref.current, {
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
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PriceChart.useEffect": ()=>{
            let ro;
            const tryInit = {
                "PriceChart.useEffect.tryInit": ()=>{
                    if (create()) {
                        mountedRef.current = true;
                    } else {
                        initAttemptsRef.current += 1;
                        if (initAttemptsRef.current < 10) {
                            setTimeout(tryInit, 200);
                        } else {
                            if (ref.current) {
                                ro = new ResizeObserver({
                                    "PriceChart.useEffect.tryInit": ()=>{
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
                                    }
                                }["PriceChart.useEffect.tryInit"]);
                                ro.observe(ref.current);
                            }
                        }
                    }
                }
            }["PriceChart.useEffect.tryInit"];
            tryInit();
            const ro2 = new ResizeObserver({
                "PriceChart.useEffect": ()=>{
                    try {
                        if (chartRef.current) chartRef.current.applyOptions({
                            width: ref.current.clientWidth
                        });
                    } catch (e) {}
                }
            }["PriceChart.useEffect"]);
            if (ref.current) ro2.observe(ref.current);
            return ({
                "PriceChart.useEffect": ()=>{
                    try {
                        ro2.disconnect();
                    } catch (e) {}
                    try {
                        if (ro) ro.disconnect();
                    } catch (e) {}
                    try {
                        if (chartRef.current) chartRef.current.remove();
                    } catch (e) {}
                }
            })["PriceChart.useEffect"];
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }
    }["PriceChart.useEffect"], []);
    // Load initial candles (OHLC) and keep polling for resampled candles
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PriceChart.useEffect": ()=>{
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
                    const res = await __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].get(url);
                    const data = res.data || [];
                    // if data empty, we won't overwrite existing candles (so ticks fallback shows)
                    if (Array.isArray(data) && data.length > 0) {
                        const candles = data.map({
                            "PriceChart.useEffect.loadCandles.candles": (d)=>({
                                    time: Math.floor(d.time / 1000),
                                    open: Number(d.open),
                                    high: Number(d.high),
                                    low: Number(d.low),
                                    close: Number(d.close)
                                })
                        }["PriceChart.useEffect.loadCandles.candles"]);
                        const vols = data.map({
                            "PriceChart.useEffect.loadCandles.vols": (d)=>({
                                    time: Math.floor(d.time / 1000),
                                    value: Number(d.volume || 0)
                                })
                        }["PriceChart.useEffect.loadCandles.vols"]);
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
            return ({
                "PriceChart.useEffect": ()=>{
                    mounted = false;
                    try {
                        clearTimeout(timer);
                    } catch (e) {}
                }
            })["PriceChart.useEffect"];
        }
    }["PriceChart.useEffect"], [
        symbol,
        timeframe,
        uploadedFile
    ]);
    // Socket listeners: 'tick' (fast last-price) and optional 'candle' (server-side aggregated candles)
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "PriceChart.useEffect": ()=>{
            // create a socket connection locally inside chart to receive low-latency updates
            try {
                // require inside effect so it runs on client
                const io = __turbopack_context__.r("[project]/frontend/node_modules/socket.io-client/build/cjs/index.js [app-client] (ecmascript)");
                const s = io('http://localhost:8000', {
                    transports: [
                        'websocket'
                    ]
                });
                socketRef.current = s;
                s.on('connect', {
                    "PriceChart.useEffect": ()=>{
                    // console.log('chart socket connected');
                    }
                }["PriceChart.useEffect"]);
                // tick handler: update fast line series
                s.on('tick', {
                    "PriceChart.useEffect": (d)=>{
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
                    }
                }["PriceChart.useEffect"]);
                // candle handler: server emitted aggregated candle for symbol
                s.on('candle', {
                    "PriceChart.useEffect": (c)=>{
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
                    }
                }["PriceChart.useEffect"]);
                s.on('disconnect', {
                    "PriceChart.useEffect": ()=>{
                    // console.log('chart socket disconnected');
                    }
                }["PriceChart.useEffect"]);
            } catch (e) {
            // If socket.io-client is not available or fails, it's fine; chart still uses HTTP polling
            // console.warn('socket init fail', e);
            }
            return ({
                "PriceChart.useEffect": ()=>{
                    try {
                        if (socketRef.current) {
                            socketRef.current.disconnect();
                            socketRef.current = null;
                        }
                    } catch (e) {}
                }
            })["PriceChart.useEffect"];
        }
    }["PriceChart.useEffect"], [
        symbol
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$frontend$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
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
_s(PriceChart, "fEcmDi19em4Sn1IZ4DhCx4ScO5o=");
_c = PriceChart;
var _c;
__turbopack_context__.k.register(_c, "PriceChart");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=frontend_app_pair_page_23dd11c8.js.map