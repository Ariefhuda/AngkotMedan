// Pintu masuk untuk Netlify: seluruh /api/* dilayani oleh API yang sama dengan server biasa.
import api from "../../server/api.js";

export default async (request) => {
  if (request.method !== "GET") return Response.json({ error: "Endpoint tidak ada" }, { status: 404 });
  const url = new URL(request.url);
  try {
    const { status, body, headers } = await api.handleApi(url.pathname.replace(/^\/api/, ""), Object.fromEntries(url.searchParams));
    return Response.json(body, { status, headers });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Terjadi kesalahan di server" }, { status: 500 });
  }
};

export const config = { path: "/api/*" };
