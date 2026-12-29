const http = require("http");
const proxy = require("http-proxy");

const upstream = "https://yara-erode.shares.zrok.io";

const gateway = proxy.createProxyServer({
  target: upstream,
  changeOrigin: true,
  secure: true,
  xfwd: true,
  ws: true
});

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("YARA gateway online");
  }

  gateway.web(req, res);
});

server.on("upgrade", (req, socket, head) => {
  gateway.ws(req, socket, head);
});

gateway.on("error", (err, req, res) => {
  console.error(err.message);
  if (res && !res.headersSent) {
    res.writeHead(502);
    res.end("YARA gateway unavailable");
  }
});

server.listen(process.env.PORT || 8080, "0.0.0.0");
