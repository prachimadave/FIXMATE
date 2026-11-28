import app from "../server.js";

// Vercel Serverless Function Handler for standalone server deployment
export default function handler(req, res) {
  return app(req, res);
}
