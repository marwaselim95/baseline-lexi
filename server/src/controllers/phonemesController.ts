import { Request, Response, NextFunction } from 'express';
import { query } from '../db';

// -----------------------------------------------------------------------
//  GET /api/phonemes
//  Returns all phoneme scores for the user, sorted ASC by accuracy_score
//  (lowest accuracy = most in need of practice, shown first in grid)
//  TODO: Integrate Azure Speech SDK for real-time phoneme scoring
// -----------------------------------------------------------------------
export async function getPhonemeScores(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = '00000000-0000-0000-0000-000000000001';

    const result = await query<{
      id: string;
      ipa_symbol: string;
      phoneme_name: string;
      accuracy_score: number;
      attempts: number;
      last_tested_at: string | null;
    }>(
      `SELECT id, ipa_symbol, phoneme_name, accuracy_score, attempts, last_tested_at
       FROM user_phoneme_scores
       WHERE user_id = $1
       ORDER BY accuracy_score ASC, attempts DESC`,
      [userId]
    );

    res.json({ phonemes: result.rows });
  } catch (err) {
    next(err);
  }
}

// -----------------------------------------------------------------------
//  GET /api/phonemes/:symbol
//  Returns a single phoneme detail (URL-encoded IPA symbol)
// -----------------------------------------------------------------------
export async function getPhonemeDetail(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = '00000000-0000-0000-0000-000000000001';
    const symbol = decodeURIComponent(req.params.symbol);

    const result = await query<{
      id: string;
      ipa_symbol: string;
      phoneme_name: string;
      accuracy_score: number;
      attempts: number;
      last_tested_at: string | null;
    }>(
      `SELECT id, ipa_symbol, phoneme_name, accuracy_score, attempts, last_tested_at
       FROM user_phoneme_scores
       WHERE user_id = $1 AND ipa_symbol = $2`,
      [userId, symbol]
    );

    if (result.rowCount === 0) {
      res.status(404).json({ error: 'Phoneme not found.' });
      return;
    }

    // Fetch example words containing this phoneme from vocabulary
    // TODO: Add phoneme_symbols column to vocabulary for precise matching
    const wordResult = await query<{ word: string; phonetic: string }>(
      `SELECT word, phonetic FROM vocabulary
       WHERE phonetic LIKE $1
       LIMIT 5`,
      [`%${symbol}%`]
    );

    res.json({
      ...result.rows[0],
      exampleWords: wordResult.rows,
    });
  } catch (err) {
    next(err);
  }
}

// -----------------------------------------------------------------------
//  PATCH /api/phonemes/:symbol/score
//  Body: { accuracyScore: number }  (0.0 to 1.0)
//  Updates the phoneme score after a practice session
//  TODO: Remove this endpoint when Azure SDK drives scores automatically
// -----------------------------------------------------------------------
export async function updatePhonemeScore(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = '00000000-0000-0000-0000-000000000001';
    const symbol = decodeURIComponent(req.params.symbol);
    const { accuracyScore } = req.body as { accuracyScore: number };

    if (typeof accuracyScore !== 'number' || accuracyScore < 0 || accuracyScore > 1) {
      res.status(400).json({ error: 'accuracyScore must be a number between 0 and 1.' });
      return;
    }

    await query(
      `UPDATE user_phoneme_scores
       SET accuracy_score = $1,
           attempts = attempts + 1,
           last_tested_at = NOW()
       WHERE user_id = $2 AND ipa_symbol = $3`,
      [accuracyScore, userId, symbol]
    );

    res.json({ updated: true, symbol, accuracyScore });
  } catch (err) {
    next(err);
  }
}
