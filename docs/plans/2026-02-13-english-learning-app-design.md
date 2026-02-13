# English Learning H5 App - Product Design

## Overview

A responsive H5 application for English vocabulary learning, usable on both PC and mobile. Users import word lists, learn words through contextual sentences, practice through progressive dictation, and consolidate through Chinese-to-English translation.

## Tech Stack

- **Frontend**: React 18 + Next.js 14 (App Router) + TypeScript + TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: NextAuth.js (username/password + extensible social login)
- **AI**: Volcengine API (default) + user-configurable providers
- **Speech**: Web Speech API (TTS + ASR) with upgrade path to professional APIs
- **Deployment**: Vercel or self-hosted Docker

## Core Features

### 1. User Onboarding

- Register/login with username and password
- Initial assessment test to determine English level (Beginner / Intermediate / Advanced)
- Level affects AI-generated sentence difficulty
- Users can manually adjust level in settings

### 2. Word List Management

**Import**:
- Excel (.xlsx/.xls) import with preview and confirmation
- Required columns: word, definition
- Optional columns: example sentence, unit/group, phonetic
- Auto-grouping fallback if no groups in Excel (default: 10 words per sub-unit)

**Built-in Lists**:
- Pre-loaded IELTS core vocabulary (MVP)
- Extensible to CET-4/6, TOEFL, GRE, etc. (Phase 3)

**Grouping**:
- Default: use word list's own grouping
- Fallback: system auto-groups by configurable size
- User can freely adjust grouping

### 3. Learning Modes

#### Fragmented Learning Mode (for spare time)

Each sub-unit contains 5-10 words. Flow per sub-unit:

1. **Word Card**: Display word + phonetic + definition
2. **Example Sentence**: Target word highlighted, TTS playback
3. **Guided Reading**: TTS plays sentence with word-by-word highlighting
4. **Follow-along (optional)**: If enabled, user records voice → speech recognition judges correctness
5. **Manual advance**: If follow-along disabled, user clicks "Next"
6. After all words → automatically enter dictation test

#### Continuous Learning Mode (for dedicated study time)

- AI strings unit words into a **coherent story/paragraph**
- Or selects **article excerpts** (e.g., from The Economist) containing target words
- Reading view: target words underlined/highlighted, clickable for definitions
- TTS can read full text with sentence-by-sentence or word-by-word highlighting
- After reading → enter dictation test

### 4. Progressive Dictation Test

Three rounds of increasing difficulty (only tests learned words):

1. **Listen & Spell Words**: Play word pronunciation → user types the word
2. **Sentence Fill-in-the-blank**: Play sentence → learned words are blanked → user fills in
3. **Full Sentence Dictation**: Play complete sentence → user writes entire sentence

- Instant feedback: green checkmark for correct, red with correct answer for wrong
- Wrong answers automatically added to mistake notebook
- Star rating (1-3 stars) based on accuracy

### 5. Unit Summary - Chinese to English Translation (Boss Level)

- Display Chinese sentence → user inputs English translation
- Input modes: keyboard typing OR voice input
- Scoring: keyword matching (not exact match required)
- Show comparison: user answer vs reference answer, differences highlighted
- Display unit total score and weak words

### 6. Mistake Notebook

- Auto-collects wrong answers from dictation and translation
- Categorized by error type: spelling, listening, translation
- Dedicated practice mode using same test formats
- Higher error count → higher review frequency
- Words removed after N consecutive correct answers

### 7. Spaced Repetition Review System

Based on modified Ebbinghaus forgetting curve + SM-2 algorithm:

- Each word has independent review schedule
- Review intervals: 1hr → 1d → 2d → 4d → 7d → 15d → 30d
- Daily login shows "Today's Review" with due words
- Wrong answer → reset to shorter interval
- Correct answer → extend interval per algorithm
- Dashboard shows: review count, streak days, mastery progress

### 8. Gamification

**Points & Achievements**:
- XP for completing learning/tests
- "Streak" badge for consecutive days
- Milestone achievements (100 words, 500 words, etc.)
- Bonus XP for perfect scores

**Levels & Progress**:
- Each sub-unit is a "level" with star rating (0-3 stars)
- Unit summary is a "Boss level"
- Progress map: visual game-map showing learning progress
- Completed nodes in color, locked nodes grayed out

**Fun Interactions**:
- Animations and sound effects on correct answers
- "Combo" streak counter for consecutive correct answers
- Timed challenge mode (Phase 3)
- Daily quote on homepage

**Social (Phase 3)**:
- Leaderboard
- Friend PK challenges

## Page Structure

```
/                    → Dashboard (today's review, progress, streak, daily quote)
/assessment          → Initial level assessment
/wordlists           → Word list management (import, browse, built-in)
/learn/[unitId]      → Learning mode (fragmented / continuous)
/test/[unitId]       → Dictation test (progressive levels)
/review/[unitId]     → Unit summary (Chinese-to-English Boss level)
/mistakes            → Mistake notebook
/daily-review        → Today's review (spaced repetition)
/achievements        → Achievements & points
/settings            → Settings (API config, learning preferences)
```

## AI Integration

**Sentence Generation**:
- Use preset sentences when available in word list
- Fall back to Volcengine API for generation
- Cache generated sentences in database
- Prompt adjusts by user level:
  - Beginner: simple sentences, 8-12 words
  - Intermediate: compound sentences with clauses, 12-18 words
  - Advanced: complex structures, academic/formal tone, 15-25 words

**Story/Article Generation** (Continuous mode):
- Generate coherent paragraphs containing multiple target words
- Or simulate magazine-style articles with target vocabulary

**API Configuration**:
- Default Volcengine API key stored in backend env vars
- Users can configure own API key in settings (encrypted in DB)
- Extensible provider architecture

## Speech Capabilities

**TTS (Text-to-Speech)**:
- Default: Web Speech API (speechSynthesis)
- Accent selection: American / British English
- Word-by-word sync via SpeechSynthesisUtterance boundary events
- Upgrade path to Volcengine TTS or similar

**ASR (Speech Recognition)**:
- Default: Web Speech API (SpeechRecognition)
- Follow-along judgment: text similarity comparison with original
- Lenient scoring: allow minor deviations (articles, etc.), focus on key words
- Upgrade path to professional pronunciation assessment API

## Responsive Design Strategy

- Mobile-first design with TailwindCSS breakpoints (sm/md/lg)
- Mobile: bottom tab navigation, card swipe interaction
- PC: sidebar navigation, multi-column card layout, keyboard shortcuts
- Single codebase, responsive components

## Phased Delivery

### Phase 1 - MVP (Core Loop)
- Username/password auth
- Simple assessment test (multiple choice)
- Excel import + 1 built-in word list (IELTS core)
- Fragmented learning mode (word cards + TTS + word-by-word highlighting)
- Progressive dictation test (word → fill-blank → full sentence)
- Chinese-to-English summary (keyboard input)
- Spaced repetition review
- Mistake notebook (auto-collect + practice)
- Basic XP system + streak counter
- Responsive layout (PC + mobile)

### Phase 2 - Experience Enhancement
- Follow-along mode (speech recognition)
- Voice input for Chinese-to-English
- Continuous learning mode (AI stories/paragraphs)
- Progress map visualization
- Star rating + Boss levels
- Combo streaks + animations/sound effects

### Phase 3 - Content & Social
- Magazine article excerpts
- More built-in word lists (CET-4/6, TOEFL, GRE, etc.)
- Full achievement system
- Timed challenge mode
- Daily quote
- User-configurable API keys
- Leaderboard / Friend PK
