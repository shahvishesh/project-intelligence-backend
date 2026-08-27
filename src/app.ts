import express from "express";

import authRoutes from "./routes/auth.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import invitationRoutes from "./routes/invitation.routes.js";

const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api", invitationRoutes);

app.use(errorHandler);

export default app;