import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { errorHandler } from './middleware/errorHandler';
import { authenticate, requireRole } from './middleware/auth';
import { login } from './controllers/authController';
import { startImport, batchIngest } from './controllers/importController';
import { getCases, getCaseDetails, deleteCase } from './controllers/caseController';

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true
}));

app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(compression());
app.use(express.json({ limit: '10mb' }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
app.use('/api', limiter);

app.post('/api/login', login);

app.get('/api/cases', authenticate, getCases);
app.get('/api/cases/:id', authenticate, getCaseDetails);
app.delete('/api/cases/:id', authenticate, requireRole('ADMIN'), deleteCase);

app.post('/api/imports/start', authenticate, startImport);
app.post('/api/cases/batch', authenticate, batchIngest);

app.get('/health', (_req, res) => { res.status(200).send('OK'); });

app.use(errorHandler);

export default app;