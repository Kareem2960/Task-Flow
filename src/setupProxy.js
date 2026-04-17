const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function (app) {
  const target = process.env.REACT_APP_API_URL || "http://localhost:5150";

  app.use(
    ["/api", "/notifications"],
    createProxyMiddleware({
      target,
      changeOrigin: true,
      ws: true,
    })
  );
};

