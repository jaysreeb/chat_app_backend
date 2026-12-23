import express, {Response} from 'express';
import authRoutes from './routes/auth';
import usersRouter from './routes/users';
import getHealth from './routes/health';
import { AuthRequest, authenticateToken} from './middleware/auth';
import cookieParser from 'cookie-parser';
import * as dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL||'http://localhost:5173',
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.use('api/health', getHealth);

app.use('/api/auth', authRoutes);
app.use('/api/users', authenticateToken, usersRouter);

app.get('/api/me', authenticateToken, (req: AuthRequest, res:Response) => {
  res.json({
    message: 'You are authenticated',
    userId: req.userId,
    email: req.email,
    username: req.username,
  });
});

export default app;