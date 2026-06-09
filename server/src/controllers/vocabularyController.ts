import { Request, Response, NextFunction } from 'express';
import { query } from '../db';

// -----------------------------------------------------------------------
//  GET /api/vocabulary
//  Query params: search (string), page (number), limit (number)
//  Uses ILIKE for basic substring matching.
//  TODO: Integrate vector database / LLM for semantic search
// -----------------------------------------------------------------------
export async function searchVocabulary(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = '00000000-0000-0000-0000-000000000001';
    const search = (req.query.search as string) || '';
    const page   = Math.max(1, parseInt((req.query.page as string) || '1'));
    const limit  = Math.min(50, Math.max(1, parseInt((req.query.limit as string) || '10')));
    const offset = (page - 1) * limit;

    const searchPattern = `%${search}%`;

    const result = await query<{
      id: string;
      word: string;
      native_translation: string;
      phonetic: string;
      difficulty_level: number;
      part_of_speech: string;
      is_saved: boolean;
    }>(
      `SELECT
         v.id,
         v.word,
         v.native_translation,
         v.phonetic,
         v.difficulty_level,
         v.part_of_speech,
         EXISTS(
           SELECT 1 FROM user_vocab_srs uvs
           WHERE uvs.vocabulary_id = v.id AND uvs.user_id = $1
         ) AS is_saved
       FROM vocabulary v
       WHERE v.word ILIKE $2
          OR v.native_translation ILIKE $2
       ORDER BY v.word ASC
       LIMIT $3 OFFSET $4`,
      [userId, searchPattern, limit, offset]
    );

    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM vocabulary
       WHERE word ILIKE $1 OR native_translation ILIKE $1`,
      [searchPattern]
    );

    res.json({
      items: result.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      limit,
      hasMore: offset + limit < parseInt(countResult.rows[0].count),
    });
  } catch (err) {
    next(err);
  }
}

// -----------------------------------------------------------------------
//  GET /api/vocabulary/:id
//  Returns a single vocabulary item with all its contexts
// -----------------------------------------------------------------------
export async function getVocabularyDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = '00000000-0000-0000-0000-000000000001';
    const { id } = req.params;

    const vocabResult = await query<{
      id: string;
      word: string;
      native_translation: string;
      phonetic: string;
      difficulty_level: number;
      part_of_speech: string;
    }>(
      `SELECT id, word, native_translation, phonetic, difficulty_level, part_of_speech
       FROM vocabulary WHERE id = $1`,
      [id]
    );

    if (vocabResult.rowCount === 0) {
      res.status(404).json({ error: 'Vocabulary item not found.' });
      return;
    }

    const contextsResult = await query<{
      id: string;
      industry_tag: string;
      definition: string;
      example_sentence: string;
    }>(
      `SELECT id, industry_tag, definition, example_sentence
       FROM contexts WHERE vocabulary_id = $1 ORDER BY industry_tag ASC`,
      [id]
    );

    const savedResult = await query<{ stage: number }>(
      `SELECT stage FROM user_vocab_srs
       WHERE user_id = $1 AND vocabulary_id = $2`,
      [userId, id]
    );

    res.json({
      ...vocabResult.rows[0],
      contexts: contextsResult.rows,
      isSaved: savedResult.rowCount! > 0,
      stage: savedResult.rows[0]?.stage ?? null,
    });
  } catch (err) {
    next(err);
  }
}

// -----------------------------------------------------------------------
//  GET /api/vocabulary/saved
//  Returns all saved words for the user's Vault, grouped for display
// -----------------------------------------------------------------------
export async function getSavedVocabulary(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = '00000000-0000-0000-0000-000000000001';

    const result = await query<{
      vocabulary_id: string;
      word: string;
      native_translation: string;
      phonetic: string;
      part_of_speech: string;
      stage: number;
      created_at: string;
    }>(
      `SELECT
         uvs.vocabulary_id,
         v.word,
         v.native_translation,
         v.phonetic,
         v.part_of_speech,
         uvs.stage,
         uvs.created_at
       FROM user_vocab_srs uvs
       JOIN vocabulary v ON v.id = uvs.vocabulary_id
       WHERE uvs.user_id = $1
       ORDER BY uvs.created_at DESC`,
      [userId]
    );

    res.json({ saved: result.rows });
  } catch (err) {
    next(err);
  }
}

// -----------------------------------------------------------------------
//  POST /api/vocabulary/save
//  Body: { vocabularyId: string }
//  Upserts into user_vocab_srs at Stage 1
// -----------------------------------------------------------------------
export async function saveVocabulary(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = '00000000-0000-0000-0000-000000000001';
    const { vocabularyId } = req.body as { vocabularyId: string };

    if (!vocabularyId) {
      res.status(400).json({ error: 'vocabularyId is required.' });
      return;
    }

    await query(
      `INSERT INTO user_vocab_srs (user_id, vocabulary_id, stage, next_scheduled_time)
       VALUES ($1, $2, 1, NOW())
       ON CONFLICT (user_id, vocabulary_id) DO NOTHING`,
      [userId, vocabularyId]
    );

    res.json({ saved: true, vocabularyId });
  } catch (err) {
    next(err);
  }
}

// -----------------------------------------------------------------------
//  DELETE /api/vocabulary/unsave/:vocabularyId
//  Removes from user_vocab_srs (loses all SRS progress)
// -----------------------------------------------------------------------
export async function unsaveVocabulary(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = '00000000-0000-0000-0000-000000000001';
    const { vocabularyId } = req.params;

    await query(
      `DELETE FROM user_vocab_srs
       WHERE user_id = $1 AND vocabulary_id = $2`,
      [userId, vocabularyId]
    );

    res.json({ unsaved: true, vocabularyId });
  } catch (err) {
    next(err);
  }
}
