import express from 'express';

import authRoutes from './routes/auth.routes.js';
import { errorHandler } from './middleware/errorHandler.js';
import invitationRoutes from './routes/invitation.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use('/api/auth', authRoutes);

app.use('/api', invitationRoutes);

app.use(errorHandler);

export default app;
