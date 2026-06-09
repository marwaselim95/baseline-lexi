import { Request, Response, NextFunction } from 'express';
import { query } from '../db';

// -----------------------------------------------------------------------
//  SRS Promotion / Demotion Algorithm
//  Implements the exact stage ladder defined in the Lexi SRS specification.
// -----------------------------------------------------------------------

type SRSStage = 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface SRSResult {
  newStage: SRSStage;
  nextScheduledTime: Date;
  newStreak: number;
}

function computeNextScheduledTime(stage: SRSStage): Date {
  const now = new Date();
  switch (stage) {
    case 1: return new Date(now.getTime() + 3 * 60 * 60 * 1000);          // +3 hours
    case 2: return new Date(now.getTime() + 24 * 60 * 60 * 1000);         // +1 day
    case 3: return new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);     // +3 days
    case 4: return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);     // +1 week
    case 5: return new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000);    // +3 weeks
    case 6: return new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);    // +2 months (~60 days)
    case 7: return new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);   // Mastered — no reschedule needed
    default: return new Date(now.getTime() + 3 * 60 * 60 * 1000);
  }
}

function applySRSLogic(
  currentStage: SRSStage,
  currentStreak: number,
  correct: boolean
): SRSResult {
  let newStage: SRSStage = currentStage;
  let newStreak = currentStreak;

  if (correct) {
    switch (currentStage) {
      case 1: newStage = 2; newStreak = 0; break;
      case 2: newStage = 3; newStreak = 0; break;
      case 3: newStage = 4; newStreak = 0; break;
      case 4: newStage = 5; newStreak = 0; break;
      case 5: newStage = 6; newStreak = 0; break;
      case 6:
        newStreak = currentStreak + 1;
        if (newStreak >= 3) {
          newStage = 7; // Mastered!
          newStreak = 0;
        } else {
          newStage = 6;
        }
        break;
      case 7:
        // Already mastered — no change
        newStage = 7;
        newStreak = 0;
        break;
    }
  } else {
    // Demotion logic
    switch (currentStage) {
      case 1: newStage = 1; newStreak = 0; break; // Stays at Stage 1
      case 2: newStage = 1; newStreak = 0; break;
      case 3: newStage = 2; newStreak = 0; break;
      case 4: newStage = 2; newStreak = 0; break;
      case 5: newStage = 2; newStreak = 0; break;
      case 6: newStage = 2; newStreak = 0; break;
      case 7: newStage = 7; newStreak = 0; break; // Mastered cannot be demoted
    }
  }

  return {
    newStage,
    nextScheduledTime: computeNextScheduledTime(newStage),
    newStreak,
  };
}

// -----------------------------------------------------------------------
//  GET /api/srs/queue
//  Returns all vocabulary items due for review (next_scheduled_time <= NOW())
// -----------------------------------------------------------------------
export async function getSRSQueue(req: Request, res: Response, next: NextFunction) {
  try {
    // Phase 1: mock user ID. TODO: Replace with JWT-decoded userId in Phase 2.
    const userId = '00000000-0000-0000-0000-000000000001';

    const result = await query<{
      user_id: string;
      vocabulary_id: string;
      stage: number;
      next_scheduled_time: string;
      stage_6_streak: number;
      correct_count: number;
      incorrect_count: number;
      word: string;
      native_translation: string;
      phonetic: string;
      part_of_speech: string;
    }>(
      `SELECT
         uvs.user_id,
         uvs.vocabulary_id,
         uvs.stage,
         uvs.next_scheduled_time,
         uvs.stage_6_streak,
         uvs.correct_count,
         uvs.incorrect_count,
         v.word,
         v.native_translation,
         v.phonetic,
         v.part_of_speech
       FROM user_vocab_srs uvs
       JOIN vocabulary v ON v.id = uvs.vocabulary_id
       WHERE uvs.user_id = $1
         AND uvs.next_scheduled_time <= NOW()
         AND uvs.stage < 7
       ORDER BY uvs.next_scheduled_time ASC`,
      [userId]
    );

    res.json({ queue: result.rows, count: result.rowCount });
  } catch (err) {
    next(err);
  }
}

// -----------------------------------------------------------------------
//  POST /api/srs/answer
//  Body: { vocabularyId: string, correct: boolean }
// -----------------------------------------------------------------------
export async function submitSRSAnswer(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = '00000000-0000-0000-0000-000000000001';
    const { vocabularyId, correct } = req.body as { vocabularyId: string; correct: boolean };

    if (!vocabularyId || typeof correct !== 'boolean') {
      res.status(400).json({ error: 'vocabularyId and correct (boolean) are required.' });
      return;
    }

    // Fetch current state
    const current = await query<{
      stage: number;
      stage_6_streak: number;
      correct_count: number;
      incorrect_count: number;
    }>(
      `SELECT stage, stage_6_streak, correct_count, incorrect_count
       FROM user_vocab_srs
       WHERE user_id = $1 AND vocabulary_id = $2`,
      [userId, vocabularyId]
    );

    if (current.rowCount === 0) {
      res.status(404).json({ error: 'Item not found in user SRS queue.' });
      return;
    }

    const { stage, stage_6_streak, correct_count, incorrect_count } = current.rows[0];
    const { newStage, nextScheduledTime, newStreak } = applySRSLogic(
      stage as SRSStage,
      stage_6_streak,
      correct
    );

    await query(
      `UPDATE user_vocab_srs SET
         stage = $1,
         next_scheduled_time = $2,
         stage_6_streak = $3,
         correct_count = $4,
         incorrect_count = $5,
         last_reviewed_at = NOW()
       WHERE user_id = $6 AND vocabulary_id = $7`,
      [
        newStage,
        nextScheduledTime.toISOString(),
        newStreak,
        correct ? correct_count + 1 : correct_count,
        correct ? incorrect_count : incorrect_count + 1,
        userId,
        vocabularyId,
      ]
    );

    res.json({
      previousStage: stage,
      newStage,
      nextScheduledTime,
      mastered: newStage === 7,
      streak: newStreak,
    });
  } catch (err) {
    next(err);
  }
}
