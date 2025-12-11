import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import app from "./backend/app.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const server = express();

// Servir frontend
server.use(express.static(path.join(__dirname, "frontend")));


server.use("/api", app);


server.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🔥 Servidor rodando em http://localhost:${PORT}`);
});
