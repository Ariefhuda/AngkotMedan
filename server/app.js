const path = require("path");
const express = require("express");
const { handleApi } = require("./api");

const app = express();
app.disable("x-powered-by");

app.get("/api/*rest", async (req, res) => {
  const { status, body, headers } = await handleApi(req.path.slice(4), req.query);
  res.status(status).set(headers).json(body);
});
app.use("/api", (req, res) => res.status(404).json({ error: "Endpoint tidak ada" }));

// Halaman statis. /tentang dan /semua-trayek dilayani dari berkas .html-nya.
app.use(express.static(path.join(__dirname, "..", "public"), { extensions: ["html"] }));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, "..", "public", "404.html")));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server" });
});

module.exports = app;
