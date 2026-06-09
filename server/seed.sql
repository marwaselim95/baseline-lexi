-- =============================================================
--  Lexi PWA — Seed Data (Phase 1 Baseline)
--  Mock data for Arabic speakers learning English
-- =============================================================

-- Mock user (matches mock auth in frontend: userId = mock-user-001)
INSERT INTO users (id, email, display_name, native_language, target_language)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'learner@lexi.app',
  'Marwa',
  'ar',
  'en'
) ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------
-- VOCABULARY (20 words, mixed difficulty)
-- ---------------------------------------------------------------
INSERT INTO vocabulary (id, word, native_translation, phonetic, difficulty_level, part_of_speech) VALUES
  ('v001', 'Ephemeral',    'عابر / زائل',       '/ɪˈfem.ər.əl/',   3, 'adjective'),
  ('v002', 'Serendipity',  'اكتشاف سعيد بالصدفة', '/ˌser.ənˈdɪp.ɪ.ti/', 3, 'noun'),
  ('v003', 'Resilient',    'مرن / صامد',         '/rɪˈzɪl.i.ənt/',  2, 'adjective'),
  ('v004', 'Nuance',       'فروق دقيقة',          '/ˈnjuː.ɑːns/',    2, 'noun'),
  ('v005', 'Eloquent',     'بليغ / فصيح',         '/ˈel.ə.kwənt/',   2, 'adjective'),
  ('v006', 'Ambiguous',    'غامض / ملتبس',        '/æmˈbɪɡ.ju.əs/', 2, 'adjective'),
  ('v007', 'Pragmatic',    'براغماتي / عملي',     '/præɡˈmæt.ɪk/',   2, 'adjective'),
  ('v008', 'Catalyst',     'محفز / عامل تغيير',   '/ˈkæt.ə.lɪst/',   2, 'noun'),
  ('v009', 'Intricacy',    'تعقيد / تشابك',        '/ˈɪn.trɪ.kə.si/', 3, 'noun'),
  ('v010', 'Leverage',     'نفوذ / رافعة',         '/ˈlev.ər.ɪdʒ/',   1, 'noun/verb'),
  ('v011', 'Threshold',    'عتبة / حد',           '/ˈθreʃ.həʊld/',   1, 'noun'),
  ('v012', 'Iterate',      'يكرر / يطور تدريجياً', '/ˈɪt.ə.reɪt/',   2, 'verb'),
  ('v013', 'Paradigm',     'نموذج / إطار فكري',   '/ˈpær.ə.daɪm/',   3, 'noun'),
  ('v014', 'Coherent',     'متماسك / منسجم',      '/kəʊˈhɪər.ənt/',  2, 'adjective'),
  ('v015', 'Acknowledge',  'يعترف / يُقر',         '/əkˈnɒl.ɪdʒ/',   1, 'verb'),
  ('v016', 'Profound',     'عميق / بالغ الأهمية',  '/prəˈfaʊnd/',    2, 'adjective'),
  ('v017', 'Scrutinize',   'يفحص بدقة',           '/ˈskruː.tɪ.naɪz/',2, 'verb'),
  ('v018', 'Meticulous',   'دقيق / متأنٍّ',        '/məˈtɪk.jʊ.ləs/', 3, 'adjective'),
  ('v019', 'Synthesis',    'تركيب / دمج',          '/ˈsɪn.θɪ.sɪs/',  3, 'noun'),
  ('v020', 'Tenacious',    'مثابر / عنيد',         '/tɪˈneɪ.ʃəs/',   2, 'adjective')
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------
-- CONTEXTS (multiple contexts per word)
-- ---------------------------------------------------------------
INSERT INTO contexts (vocabulary_id, industry_tag, definition, example_sentence) VALUES
  -- Ephemeral
  ('v001', 'General',    'Lasting for a very short time.',
   'The ephemeral beauty of cherry blossoms makes them all the more precious.'),
  ('v001', 'Technology', 'In computing, data that exists temporarily in memory.',
   'The ephemeral container was deleted automatically after the task completed.'),

  -- Serendipity
  ('v002', 'General',    'The occurrence of events by chance in a happy or beneficial way.',
   'Finding that rare book at a garage sale was pure serendipity.'),
  ('v002', 'Business',   'An unexpected discovery that leads to innovation.',
   'The discovery of penicillin was a case of scientific serendipity.'),

  -- Resilient
  ('v003', 'Psychology', 'Able to withstand or recover quickly from difficult conditions.',
   'Resilient individuals tend to view setbacks as learning opportunities.'),
  ('v003', 'Technology', 'A system designed to recover from failures automatically.',
   'The resilient microservices architecture ensured zero downtime during the outage.'),

  -- Nuance
  ('v004', 'General',    'A subtle difference in meaning, expression, or sound.',
   'Her translation captured every nuance of the original Arabic poem.'),
  ('v004', 'Medical',    'A slight variation in symptoms that changes the diagnosis.',
   'The nuance between acute and chronic pain guides the treatment plan.'),

  -- Eloquent
  ('v005', 'General',    'Fluent or persuasive in speaking or writing.',
   'The eloquent speaker captivated the entire audience for two hours.'),

  -- Ambiguous
  ('v006', 'General',    'Open to more than one interpretation; not clear.',
   'The contract clause was deliberately ambiguous to allow flexibility.'),
  ('v006', 'Technology', 'When a grammar rule can be parsed in multiple ways.',
   'The ambiguous syntax caused a compilation error in the parser.'),

  -- Pragmatic
  ('v007', 'Business',   'Dealing with things sensibly based on practical considerations.',
   'A pragmatic approach to the budget crisis saved the startup.'),

  -- Catalyst
  ('v008', 'General',    'A person or thing that precipitates an event.',
   'The new policy acted as a catalyst for widespread social change.'),
  ('v008', 'Medical',    'A substance that increases the rate of a chemical reaction.',
   'Enzymes serve as biological catalysts in metabolic processes.'),

  -- Intricacy
  ('v009', 'General',    'The quality of being very complicated or detailed.',
   'The intricacy of the Persian carpet design took a decade to complete.'),

  -- Leverage
  ('v010', 'Business',   'Use (something) to maximum advantage.',
   'We can leverage our existing customer base to launch the new product.'),
  ('v010', 'Technology', 'Use of borrowed capital to increase potential return.',
   'The startup leveraged cloud infrastructure to scale without CapEx.'),

  -- Threshold
  ('v011', 'General',    'A point or level that must be exceeded for something to happen.',
   'The pain threshold varies widely from person to person.'),
  ('v011', 'Technology', 'A value that determines when an action is triggered.',
   'Set the alert threshold to 90% CPU utilization to prevent crashes.'),

  -- Iterate
  ('v012', 'Technology', 'To repeat a process, making improvements each time.',
   'Agile teams iterate on features every two-week sprint.'),

  -- Paradigm
  ('v013', 'General',    'A typical example or pattern of something; a model.',
   'Remote work has become the new paradigm for knowledge workers.'),
  ('v013', 'Technology', 'A fundamental style of computer programming.',
   'Functional programming is a paradigm that avoids mutable state.'),

  -- Coherent
  ('v014', 'General',    'Logical and consistent; forming a unified whole.',
   'Her argument was coherent and backed by solid evidence.'),

  -- Acknowledge
  ('v015', 'General',    'Accept or admit the existence or truth of something.',
   'He finally acknowledged that the project had gone off track.'),

  -- Profound
  ('v016', 'General',    'Very great or intense; having deep insight.',
   'Reading that novel had a profound effect on my worldview.'),

  -- Scrutinize
  ('v017', 'General',    'Examine or inspect closely and thoroughly.',
   'The auditors scrutinized every transaction from the past year.'),

  -- Meticulous
  ('v018', 'General',    'Showing great attention to detail; very careful.',
   'Her meticulous notes made exam preparation effortless.'),

  -- Synthesis
  ('v019', 'General',    'The combination of ideas to form a theory or system.',
   'The research paper offered a brilliant synthesis of two competing theories.'),
  ('v019', 'Medical',    'The production of a substance in a living organism.',
   'Protein synthesis occurs in the ribosomes of every cell.'),

  -- Tenacious
  ('v020', 'General',    'Tending to keep a firm hold of something; persistent.',
   'Her tenacious spirit carried her through years of medical school.')
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------
-- USER_VOCAB_SRS — mock user progress at various stages
-- ---------------------------------------------------------------
INSERT INTO user_vocab_srs (user_id, vocabulary_id, stage, next_scheduled_time, stage_6_streak, correct_count, incorrect_count) VALUES
  ('00000000-0000-0000-0000-000000000001', 'v001', 3, NOW() - INTERVAL '1 hour', 0, 5, 1),
  ('00000000-0000-0000-0000-000000000001', 'v002', 1, NOW() - INTERVAL '2 hours', 0, 1, 0),
  ('00000000-0000-0000-0000-000000000001', 'v003', 5, NOW() - INTERVAL '3 days', 0, 10, 2),
  ('00000000-0000-0000-0000-000000000001', 'v004', 2, NOW() - INTERVAL '5 hours', 0, 3, 1),
  ('00000000-0000-0000-0000-000000000001', 'v005', 4, NOW() - INTERVAL '2 days', 0, 8, 0),
  ('00000000-0000-0000-0000-000000000001', 'v006', 1, NOW() + INTERVAL '2 hours', 0, 0, 0),
  ('00000000-0000-0000-0000-000000000001', 'v007', 6, NOW() - INTERVAL '1 day', 2, 15, 1),
  ('00000000-0000-0000-0000-000000000001', 'v008', 7, NOW() + INTERVAL '999 days', 0, 20, 0),
  ('00000000-0000-0000-0000-000000000001', 'v009', 2, NOW() - INTERVAL '30 minutes', 0, 2, 2),
  ('00000000-0000-0000-0000-000000000001', 'v010', 3, NOW() - INTERVAL '4 hours', 0, 6, 1),
  ('00000000-0000-0000-0000-000000000001', 'v011', 1, NOW() - INTERVAL '1 hour', 0, 1, 0),
  ('00000000-0000-0000-0000-000000000001', 'v012', 4, NOW() - INTERVAL '8 days', 0, 9, 2),
  ('00000000-0000-0000-0000-000000000001', 'v013', 2, NOW() - INTERVAL '6 hours', 0, 3, 3),
  ('00000000-0000-0000-0000-000000000001', 'v014', 1, NOW() + INTERVAL '1 hour', 0, 0, 0),
  ('00000000-0000-0000-0000-000000000001', 'v015', 5, NOW() - INTERVAL '5 days', 0, 12, 1)
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------
-- USER_PHONEME_SCORES — English phonemes sorted by difficulty
-- (Arabic speakers typically struggle with θ, ð, p, v, ŋ, æ)
-- ---------------------------------------------------------------
INSERT INTO user_phoneme_scores (user_id, ipa_symbol, phoneme_name, accuracy_score, attempts) VALUES
  ('00000000-0000-0000-0000-000000000001', 'θ',  'Voiceless TH (think)',   0.3200, 45),
  ('00000000-0000-0000-0000-000000000001', 'ð',  'Voiced TH (this)',       0.3800, 40),
  ('00000000-0000-0000-0000-000000000001', 'p',  'Voiceless P (pen)',      0.4500, 60),
  ('00000000-0000-0000-0000-000000000001', 'v',  'Voiced V (van)',         0.4800, 55),
  ('00000000-0000-0000-0000-000000000001', 'ŋ',  'NG (sing)',              0.5200, 38),
  ('00000000-0000-0000-0000-000000000001', 'æ',  'Short A (cat)',          0.5600, 70),
  ('00000000-0000-0000-0000-000000000001', 'ə',  'Schwa (about)',          0.6100, 80),
  ('00000000-0000-0000-0000-000000000001', 'ɪ',  'Short I (sit)',          0.6500, 65),
  ('00000000-0000-0000-0000-000000000001', 'ʃ',  'SH (she)',               0.7200, 50),
  ('00000000-0000-0000-0000-000000000001', 'tʃ', 'CH (chair)',             0.7500, 42),
  ('00000000-0000-0000-0000-000000000001', 'dʒ', 'J (jump)',               0.7800, 48),
  ('00000000-0000-0000-0000-000000000001', 'ɒ',  'Short O (hot)',          0.8000, 35),
  ('00000000-0000-0000-0000-000000000001', 'ʌ',  'Short U (cup)',          0.8200, 45),
  ('00000000-0000-0000-0000-000000000001', 'eɪ', 'Long A (face)',          0.8500, 55),
  ('00000000-0000-0000-0000-000000000001', 'iː', 'Long E (see)',           0.8800, 72),
  ('00000000-0000-0000-0000-000000000001', 'uː', 'Long U (food)',          0.9000, 60),
  ('00000000-0000-0000-0000-000000000001', 'aɪ', 'Long I (five)',          0.9100, 68),
  ('00000000-0000-0000-0000-000000000001', 'aʊ', 'OW (now)',               0.9300, 52),
  ('00000000-0000-0000-0000-000000000001', 'l',  'L (let)',                0.9500, 85),
  ('00000000-0000-0000-0000-000000000001', 'r',  'R (red)',                0.9700, 90)
ON CONFLICT DO NOTHING;
