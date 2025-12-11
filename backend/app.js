import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import eventsRoutes from "./routes/events.js";
import registrationsRoutes from "./routes/registrations.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Rotas internas — server.js aplicará /api/
app.use("/api/events", eventsRoutes);
app.use("/api/registrations", registrationsRoutes);


// Test route
app.get("/", (req, res) => {
  res.json({ status: "API online" });
});

export default app;
