const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

// Simple logging middleware
app.use((req, res, next) => {
    console.log(`[Proxy] ${req.method} ${req.url}`);
    next();
});

// Backend (Node/Express) — Listening on Port 5001
// In http-proxy-middleware v3, we specify path filtering inside the options object

app.use(
  createProxyMiddleware({
    pathFilter: "/api",
    target: "http://localhost:5001",
    changeOrigin: true,
    onError: (err, req, res) => {
        console.error("[Backend Error]:", err);
        res.status(502).send("Bad Gateway: Backend not reachable on 127.0.0.1:5001");
    }
  })
);

// Frontend (React/Vite) — Running on Port 5173
// General handler for everything else
app.use(
  createProxyMiddleware({
    target: "http://localhost:5173",
    changeOrigin: true,
    onError: (err, req, res) => {
        console.error("[Frontend Error]:", err);
        res.status(502).send("Bad Gateway: Frontend not reachable on 127.0.0.1:5173");
    }
  })
);

app.listen(3000, "0.0.0.0", () => {
    console.log("Unified Proxy Server (v3) running on http://127.0.0.1:3000");
    console.log("-------------------------------------------------------------");
    console.log("Routing Table:");
    console.log("  /api/*  ->  http://127.0.0.1:5001/api/*");
    console.log("  /*      ->  http://127.0.0.1:5173/*");
    console.log("-------------------------------------------------------------");
});