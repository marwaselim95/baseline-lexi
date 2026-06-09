import { Router } from 'express';
import { getSRSQueue, submitSRSAnswer } from '../controllers/srsController';

const router = Router();

// GET  /api/srs/queue  — fetch due items
router.get('/queue', getSRSQueue);

// POST /api/srs/answer — submit answer and apply SRS algorithm
router.post('/answer', submitSRSAnswer);

export default router;
