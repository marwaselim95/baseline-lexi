import { Router } from 'express';
import {
  searchVocabulary,
  getVocabularyDetail,
  getSavedVocabulary,
  saveVocabulary,
  unsaveVocabulary,
} from '../controllers/vocabularyController';

const router = Router();

// GET  /api/vocabulary?search=&page=&limit=   — ILIKE search with pagination
router.get('/', searchVocabulary);

// GET  /api/vocabulary/saved                  — all saved words for Vault
router.get('/saved', getSavedVocabulary);

// GET  /api/vocabulary/:id                    — single word with contexts
router.get('/:id', getVocabularyDetail);

// POST /api/vocabulary/save                   — save a word (Stage 1)
router.post('/save', saveVocabulary);

// DELETE /api/vocabulary/unsave/:vocabularyId — remove from vault
router.delete('/unsave/:vocabularyId', unsaveVocabulary);

export default router;
