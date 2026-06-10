import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
import { notificationService } from './services/notificationService';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors());
app.use(express.json());
app.use('/api', routes);
app.use(errorHandler);

const webhookUrl = process.env.N8N_WEBHOOK_URL ?? '';
if (webhookUrl) {
  notificationService.setWebhookUrl(webhookUrl);
  console.log(`[n8n] webhook configured: ${webhookUrl}`);
} else {
  console.log('[n8n] no webhook URL — notifications logged locally only');
}

app.listen(PORT, () => {
  console.log(`Alcovia backend listening on http://localhost:${PORT}`);
});
