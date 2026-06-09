import { Router } from 'express';
import {
  getPhonemeScores,
  getPhonemeDetail,
  updatePhonemeScore,
} from '../controllers/phonemesController';

const router = Router();

// GET   /api/phonemes              — all phoneme scores, sorted by accuracy ASC
router.get('/', getPhonemeScores);

// GET   /api/phonemes/:symbol      — single phoneme detail (URL-encoded IPA)
router.get('/:symbol', getPhonemeDetail);

// PATCH /api/phonemes/:symbol/score — update score post-practice
router.patch('/:symbol/score', updatePhonemeScore);

export default router;
