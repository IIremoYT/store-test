import express from 'express';
import authRouter from './modules/auth/auth.routes.js';
import { errorHandler } from './middleware/error-handler.js';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'LoadGame API is running' });
});

app.use('/api/v1/auth', authRouter);

app.use(errorHandler);

export default app;
