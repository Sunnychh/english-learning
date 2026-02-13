# English Learning H5 App - Phase 1 MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a responsive H5 English learning app with word list import, fragmented learning mode, progressive dictation, Chinese-to-English translation, spaced repetition, mistake tracking, and basic gamification.

**Architecture:** Next.js 14 App Router full-stack application. Frontend uses React 18 + TailwindCSS for responsive mobile-first UI. Backend uses Next.js API Routes + Prisma ORM + PostgreSQL. Auth via NextAuth.js with credentials provider. AI sentence generation via Volcengine API with preset sentence fallback.

**Tech Stack:** Next.js 14, React 18, TypeScript, TailwindCSS, Prisma, PostgreSQL, NextAuth.js, Volcengine API, Web Speech API, xlsx (Excel parsing)

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`, `next.config.ts`, `tailwind.config.ts`, `tsconfig.json`, `postcss.config.mjs`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`
- Create: `.env.example`, `.gitignore`

**Step 1: Create Next.js project**

Run:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

Expected: Project scaffolded with all config files.

**Step 2: Verify dev server starts**

Run: `npm run dev`
Expected: Server starts on http://localhost:3000, default Next.js page renders.

**Step 3: Create `.env.example`**

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/english_learning"

# NextAuth
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Volcengine AI API
VOLCENGINE_API_KEY="your-volcengine-api-key"
VOLCENGINE_API_ENDPOINT="https://ark.cn-beijing.volces.com/api/v3"
VOLCENGINE_MODEL_ID="your-model-endpoint-id"
```

**Step 4: Update `.gitignore`**

Add to `.gitignore`:
```
.env
.env.local
```

**Step 5: Clean up default page**

Replace `src/app/page.tsx` with a minimal placeholder:
```tsx
export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <h1 className="text-3xl font-bold">English Learning App</h1>
    </main>
  );
}
```

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js 14 project with TypeScript and TailwindCSS"
```

---

## Task 2: Prisma Setup & Database Schema

**Files:**
- Create: `prisma/schema.prisma`
- Create: `src/lib/prisma.ts`
- Modify: `package.json` (add prisma dependency)

**Step 1: Install Prisma**

Run:
```bash
npm install prisma --save-dev
npm install @prisma/client
npx prisma init
```

Expected: `prisma/schema.prisma` created with default content.

**Step 2: Write the database schema**

Replace `prisma/schema.prisma` with:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserLevel {
  BEGINNER
  INTERMEDIATE
  ADVANCED
}

enum WordStatus {
  NEW
  LEARNING
  MASTERED
}

enum SentenceSource {
  PRESET
  AI_GENERATED
}

enum MistakeType {
  SPELLING
  LISTENING
  TRANSLATION
}

model User {
  id             String   @id @default(cuid())
  email          String   @unique
  name           String?
  password       String
  level          UserLevel @default(BEGINNER)
  xp             Int      @default(0)
  streakDays     Int      @default(0)
  lastActiveDate DateTime?
  settings       Json     @default("{}")
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  wordLists         WordList[]
  learningProgress  LearningProgress[]
  testResults       TestResult[]
  mistakes          Mistake[]
}

model WordList {
  id          String   @id @default(cuid())
  name        String
  description String?
  isBuiltin   Boolean  @default(false)
  userId      String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  user  User?  @relation(fields: [userId], references: [id], onDelete: Cascade)
  units Unit[]
}

model Unit {
  id         String @id @default(cuid())
  name       String
  order      Int
  wordListId String

  wordList    WordList     @relation(fields: [wordListId], references: [id], onDelete: Cascade)
  words       Word[]
  testResults TestResult[]
}

model Word {
  id         String  @id @default(cuid())
  word       String
  phonetic   String?
  definition String
  unitId     String

  unit              Unit               @relation(fields: [unitId], references: [id], onDelete: Cascade)
  sentences         Sentence[]
  learningProgress  LearningProgress[]
  mistakes          Mistake[]
}

model Sentence {
  id      String         @id @default(cuid())
  english String
  chinese String
  source  SentenceSource @default(PRESET)
  wordId  String

  word Word @relation(fields: [wordId], references: [id], onDelete: Cascade)
}

model LearningProgress {
  id             String     @id @default(cuid())
  userId         String
  wordId         String
  status         WordStatus @default(NEW)
  easeFactor     Float      @default(2.5)
  interval       Int        @default(0)
  repetitions    Int        @default(0)
  lastReviewedAt DateTime?
  nextReviewAt   DateTime?
  createdAt      DateTime   @default(now())
  updatedAt      DateTime   @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  word Word @relation(fields: [wordId], references: [id], onDelete: Cascade)

  @@unique([userId, wordId])
}

model TestResult {
  id        String   @id @default(cuid())
  userId    String
  unitId    String
  type      String   // DICTATION_WORD, DICTATION_FILL, DICTATION_SENTENCE, TRANSLATION
  score     Int
  total     Int
  details   Json     @default("[]")
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  unit Unit @relation(fields: [unitId], references: [id], onDelete: Cascade)
}

model Mistake {
  id              String      @id @default(cuid())
  userId          String
  wordId          String
  type            MistakeType
  wrongAnswer     String
  correctAnswer   String
  consecutiveCorrect Int      @default(0)
  isResolved      Boolean     @default(false)
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  word Word @relation(fields: [wordId], references: [id], onDelete: Cascade)

  @@index([userId, isResolved])
}
```

**Step 3: Create Prisma client singleton**

Create `src/lib/prisma.ts`:
```ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

**Step 4: Create `.env` with local database URL**

Copy `.env.example` to `.env` and fill in local PostgreSQL credentials.

**Step 5: Run Prisma migration**

Run:
```bash
npx prisma migrate dev --name init
```

Expected: Migration applied, `prisma/migrations/` directory created.

**Step 6: Verify with Prisma Studio**

Run: `npx prisma studio`
Expected: Browser opens showing all tables (User, WordList, Unit, Word, Sentence, etc.)

**Step 7: Commit**

```bash
git add prisma/ src/lib/prisma.ts package.json package-lock.json
git commit -m "feat: add Prisma schema with all MVP data models"
```

---

## Task 3: Authentication System

**Files:**
- Create: `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/app/api/auth/register/route.ts`
- Create: `src/lib/auth.ts`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/register/page.tsx`
- Create: `src/components/AuthForm.tsx`
- Modify: `package.json` (add next-auth, bcryptjs)

**Step 1: Install auth dependencies**

Run:
```bash
npm install next-auth bcryptjs
npm install --save-dev @types/bcryptjs
```

**Step 2: Create NextAuth configuration**

Create `src/lib/auth.ts`:
```ts
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });
        if (!user) return null;

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null;

        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).id = token.id;
      return session;
    },
  },
};
```

**Step 3: Create NextAuth route handler**

Create `src/app/api/auth/[...nextauth]/route.ts`:
```ts
import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

**Step 4: Create registration API**

Create `src/app/api/auth/register/route.ts`:
```ts
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { email, password, name } = await req.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  }

  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, password: hashed, name },
  });

  return NextResponse.json({ id: user.id, email: user.email });
}
```

**Step 5: Create SessionProvider wrapper**

Create `src/components/Providers.tsx`:
```tsx
"use client";
import { SessionProvider } from "next-auth/react";

export default function Providers({ children }: { children: React.ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
```

Update `src/app/layout.tsx` to wrap with Providers.

**Step 6: Create login page**

Create `src/app/(auth)/login/page.tsx` with email/password form that calls `signIn("credentials", ...)`.

**Step 7: Create register page**

Create `src/app/(auth)/register/page.tsx` with email/password/name form that POSTs to `/api/auth/register` then auto-signs in.

**Step 8: Test auth flow manually**

Run: `npm run dev`
- Navigate to `/register`, create account → should redirect to home
- Navigate to `/login`, sign in → should redirect to home
- Verify session persists across page refreshes

**Step 9: Commit**

```bash
git add src/app/api/auth/ src/lib/auth.ts src/app/\(auth\)/ src/components/Providers.tsx src/app/layout.tsx package.json package-lock.json
git commit -m "feat: add username/password authentication with NextAuth.js"
```

---

## Task 4: Shared Layout & Navigation

**Files:**
- Create: `src/components/NavBar.tsx`
- Create: `src/components/BottomTabs.tsx`
- Modify: `src/app/layout.tsx`

**Step 1: Create responsive navigation**

Create `src/components/NavBar.tsx`:
- PC (md+): horizontal top navbar with links: Dashboard, Word Lists, Mistakes, Review, Settings
- Show user name and logout button
- Highlight current active route

Create `src/components/BottomTabs.tsx`:
- Mobile only (below md): fixed bottom tab bar with icons
- Tabs: Home, Learn, Mistakes, Review, Settings

**Step 2: Integrate into layout**

Update `src/app/layout.tsx`:
- Show NavBar for authenticated users
- Show BottomTabs for authenticated users on mobile
- Unauthenticated users see auth pages without nav

**Step 3: Add route protection middleware**

Create `src/middleware.ts`:
```ts
import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: { signIn: "/login" },
});

export const config = {
  matcher: ["/", "/wordlists/:path*", "/learn/:path*", "/test/:path*", "/review/:path*", "/mistakes", "/daily-review", "/achievements", "/settings", "/assessment"],
};
```

**Step 4: Verify navigation**

Run: `npm run dev`
- Unauthenticated: redirected to `/login`
- Authenticated on mobile: bottom tabs visible
- Authenticated on desktop: top navbar visible

**Step 5: Commit**

```bash
git add src/components/NavBar.tsx src/components/BottomTabs.tsx src/app/layout.tsx src/middleware.ts
git commit -m "feat: add responsive navigation with route protection"
```

---

## Task 5: Assessment Test Page

**Files:**
- Create: `src/app/assessment/page.tsx`
- Create: `src/app/api/assessment/route.ts`
- Create: `src/lib/assessment-data.ts`

**Step 1: Create assessment question data**

Create `src/lib/assessment-data.ts` with 15 multiple-choice questions of increasing difficulty:
- Questions 1-5: Beginner level (basic vocabulary, simple grammar)
- Questions 6-10: Intermediate level (phrasal verbs, moderate grammar)
- Questions 11-15: Advanced level (idioms, complex structures)

Each question: `{ id, question, options: string[], correctIndex, level }`.

**Step 2: Create assessment API**

Create `src/app/api/assessment/route.ts`:
- POST: receives `{ answers: number[] }`, computes score
- Scoring: Beginner correct = 1pt, Intermediate = 2pt, Advanced = 3pt
- Level thresholds: <10 → BEGINNER, 10-20 → INTERMEDIATE, >20 → ADVANCED
- Updates `user.level` in database
- Returns `{ level, score }`

**Step 3: Create assessment page**

Create `src/app/assessment/page.tsx`:
- Show one question at a time with progress bar
- Multiple-choice buttons
- After all questions → show result with level
- Button to continue to dashboard
- If user already has a level set, show option to retake or skip

**Step 4: Auto-redirect new users**

On dashboard page, check if user has completed assessment. If not, redirect to `/assessment`.

**Step 5: Test assessment flow**

Run: `npm run dev`
- New user → redirected to assessment
- Complete test → level saved, redirected to dashboard

**Step 6: Commit**

```bash
git add src/app/assessment/ src/app/api/assessment/ src/lib/assessment-data.ts
git commit -m "feat: add English level assessment test"
```

---

## Task 6: Word List Import - Excel Parsing

**Files:**
- Create: `src/app/api/wordlists/import/route.ts`
- Create: `src/lib/excel-parser.ts`
- Modify: `package.json` (add xlsx)

**Step 1: Install xlsx library**

Run: `npm install xlsx`

**Step 2: Create Excel parser utility**

Create `src/lib/excel-parser.ts`:
```ts
import * as XLSX from "xlsx";

export interface ParsedWord {
  word: string;
  definition: string;
  phonetic?: string;
  sentence?: string;
  unit?: string;
}

export function parseExcel(buffer: ArrayBuffer): ParsedWord[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);

  return rows.map((row) => {
    // Support both Chinese and English column names
    const word = row["word"] || row["单词"] || row["Word"] || "";
    const definition = row["definition"] || row["释义"] || row["Definition"] || row["中文"] || "";
    const phonetic = row["phonetic"] || row["音标"] || row["Phonetic"];
    const sentence = row["sentence"] || row["例句"] || row["Sentence"] || row["Example"];
    const unit = row["unit"] || row["单元"] || row["Unit"] || row["分组"];

    return { word: word.trim(), definition: definition.trim(), phonetic, sentence, unit };
  }).filter((w) => w.word && w.definition);
}
```

**Step 3: Write test for Excel parser**

Create `src/lib/__tests__/excel-parser.test.ts`:
```ts
import { parseExcel } from "../excel-parser";
import * as XLSX from "xlsx";

function createTestExcel(data: Record<string, string>[]): ArrayBuffer {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  return XLSX.write(wb, { type: "array", bookType: "xlsx" });
}

describe("parseExcel", () => {
  it("parses English column names", () => {
    const buffer = createTestExcel([
      { word: "hello", definition: "你好", phonetic: "/həˈloʊ/", sentence: "Hello world." },
    ]);
    const result = parseExcel(buffer);
    expect(result).toHaveLength(1);
    expect(result[0].word).toBe("hello");
    expect(result[0].definition).toBe("你好");
  });

  it("parses Chinese column names", () => {
    const buffer = createTestExcel([
      { "单词": "apple", "释义": "苹果" },
    ]);
    const result = parseExcel(buffer);
    expect(result).toHaveLength(1);
    expect(result[0].word).toBe("apple");
  });

  it("filters out rows with missing required fields", () => {
    const buffer = createTestExcel([
      { word: "hello", definition: "你好" },
      { word: "", definition: "empty" },
      { word: "no-def", definition: "" },
    ]);
    const result = parseExcel(buffer);
    expect(result).toHaveLength(1);
  });
});
```

**Step 4: Install test dependencies and run tests**

Run:
```bash
npm install --save-dev jest @types/jest ts-jest @jest/globals
npx ts-jest config:init
npm test
```

Expected: All 3 tests pass.

**Step 5: Create import API route**

Create `src/app/api/wordlists/import/route.ts`:
- Accepts multipart form data with Excel file + word list name
- Parses Excel using `parseExcel()`
- Groups words by `unit` column (or auto-groups by 10 if no unit column)
- Creates WordList → Units → Words → Sentences (if preset) in a transaction
- Returns created word list with stats

**Step 6: Commit**

```bash
git add src/lib/excel-parser.ts src/lib/__tests__/ src/app/api/wordlists/ package.json package-lock.json jest.config.ts
git commit -m "feat: add Excel word list parser with auto-grouping"
```

---

## Task 7: Word List Import - UI

**Files:**
- Create: `src/app/wordlists/page.tsx`
- Create: `src/app/wordlists/import/page.tsx`
- Create: `src/components/FileUpload.tsx`
- Create: `src/components/ImportPreview.tsx`

**Step 1: Create file upload component**

Create `src/components/FileUpload.tsx`:
- Drag-and-drop zone + click-to-browse
- Accept `.xlsx`, `.xls` only
- Show file name after selection
- Mobile-friendly (large tap target)

**Step 2: Create import preview component**

Create `src/components/ImportPreview.tsx`:
- Shows parsed word list in a table
- Columns: Word, Definition, Phonetic, Sentence, Unit
- Shows total count and unit breakdown
- Input field for word list name
- "Confirm Import" button

**Step 3: Create import page**

Create `src/app/wordlists/import/page.tsx`:
- Step 1: Upload file → parse client-side with xlsx for preview
- Step 2: Preview parsed results → user confirms
- Step 3: Submit to API → show success with link to word list

**Step 4: Create word lists page**

Create `src/app/wordlists/page.tsx`:
- List all user's word lists (API: `GET /api/wordlists`)
- Show: name, word count, unit count, progress
- "Import New" button → navigates to import page
- "Built-in Word Lists" section (handled in Task 8)

**Step 5: Create word lists API**

Create `src/app/api/wordlists/route.ts`:
- GET: return user's word lists with word/unit counts
- Include built-in word lists

**Step 6: Test import flow**

Run: `npm run dev`
- Create a test Excel file with word, definition, unit columns
- Upload → preview → confirm → see in word list page

**Step 7: Commit**

```bash
git add src/app/wordlists/ src/components/FileUpload.tsx src/components/ImportPreview.tsx src/app/api/wordlists/
git commit -m "feat: add word list import UI with preview"
```

---

## Task 8: Built-in IELTS Word List

**Files:**
- Create: `prisma/seed.ts`
- Create: `src/data/ielts-core.json`
- Modify: `package.json` (add seed script)

**Step 1: Create IELTS word data**

Create `src/data/ielts-core.json` with ~100 IELTS core words (for MVP, not the full list), organized by units:

```json
{
  "name": "IELTS Core Vocabulary",
  "description": "Essential IELTS vocabulary for academic contexts",
  "units": [
    {
      "name": "Unit 1 - Academic Basics",
      "words": [
        {
          "word": "analyze",
          "phonetic": "/ˈæn.ə.laɪz/",
          "definition": "分析；解析",
          "sentences": [
            { "english": "We need to analyze the data carefully.", "chinese": "我们需要仔细分析数据。" }
          ]
        }
      ]
    }
  ]
}
```

Include ~10 units with ~10 words each, covering common IELTS topics: Academic, Environment, Technology, Health, Education, Economy, Society, Science, Culture, Communication.

**Step 2: Create seed script**

Create `prisma/seed.ts`:
```ts
import { PrismaClient } from "@prisma/client";
import ieltsData from "../src/data/ielts-core.json";

const prisma = new PrismaClient();

async function main() {
  // Check if IELTS word list already exists
  const existing = await prisma.wordList.findFirst({
    where: { name: ieltsData.name, isBuiltin: true },
  });
  if (existing) {
    console.log("IELTS word list already seeded.");
    return;
  }

  await prisma.wordList.create({
    data: {
      name: ieltsData.name,
      description: ieltsData.description,
      isBuiltin: true,
      units: {
        create: ieltsData.units.map((unit, i) => ({
          name: unit.name,
          order: i,
          words: {
            create: unit.words.map((w) => ({
              word: w.word,
              phonetic: w.phonetic,
              definition: w.definition,
              sentences: {
                create: w.sentences.map((s) => ({
                  english: s.english,
                  chinese: s.chinese,
                  source: "PRESET",
                })),
              },
            })),
          },
        })),
      },
    },
  });

  console.log("IELTS word list seeded successfully.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

**Step 3: Add seed script to package.json**

```json
"prisma": {
  "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
}
```

Run: `npm install --save-dev ts-node`

**Step 4: Run seed**

Run: `npx prisma db seed`
Expected: "IELTS word list seeded successfully."

**Step 5: Show built-in lists in word lists page**

Update word lists page to display built-in word lists in a "Built-in" section. Users can "Add to My Lists" to copy a built-in list to their account.

**Step 6: Commit**

```bash
git add prisma/seed.ts src/data/ielts-core.json package.json
git commit -m "feat: add built-in IELTS core vocabulary with seed script"
```

---

## Task 9: AI Sentence Generation

**Files:**
- Create: `src/lib/ai/volcengine.ts`
- Create: `src/lib/ai/sentence-generator.ts`
- Create: `src/app/api/sentences/generate/route.ts`

**Step 1: Create Volcengine API client**

Create `src/lib/ai/volcengine.ts`:
```ts
interface VolcengineMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function chatCompletion(messages: VolcengineMessage[]): Promise<string> {
  const res = await fetch(`${process.env.VOLCENGINE_API_ENDPOINT}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.VOLCENGINE_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.VOLCENGINE_MODEL_ID,
      messages,
    }),
  });

  if (!res.ok) throw new Error(`Volcengine API error: ${res.status}`);
  const data = await res.json();
  return data.choices[0].message.content;
}
```

**Step 2: Create sentence generator**

Create `src/lib/ai/sentence-generator.ts`:
```ts
import { chatCompletion } from "./volcengine";
import { UserLevel } from "@prisma/client";

const LEVEL_PROMPTS: Record<UserLevel, string> = {
  BEGINNER: "Use simple sentence structures with common vocabulary. Keep sentences 8-12 words long.",
  INTERMEDIATE: "Use compound sentences with clauses. Sentences should be 12-18 words.",
  ADVANCED: "Use complex structures with academic/formal tone. Sentences should be 15-25 words.",
};

export async function generateSentence(word: string, definition: string, level: UserLevel): Promise<{ english: string; chinese: string }> {
  const prompt = `Create one English example sentence using the word "${word}" (meaning: ${definition}).
${LEVEL_PROMPTS[level]}
Return ONLY a JSON object: {"english": "...", "chinese": "..."}
The Chinese should be a natural translation, not word-by-word.`;

  const response = await chatCompletion([
    { role: "system", content: "You are an English teaching assistant. Always respond with valid JSON only." },
    { role: "user", content: prompt },
  ]);

  return JSON.parse(response);
}
```

**Step 3: Create sentence generation API**

Create `src/app/api/sentences/generate/route.ts`:
- POST: `{ wordId }` → check if word has sentences → if not, generate via AI → save to DB → return sentence
- Rate limiting: max 10 generations per minute per user

**Step 4: Add sentence fallback logic**

Update the generator to handle API failures gracefully: if Volcengine fails, return a simple template-based sentence like "I learned the word [word] today." as a fallback.

**Step 5: Test sentence generation**

Run: `npm run dev`
- Call API with a word that has no preset sentence
- Verify AI-generated sentence is returned and saved to DB

**Step 6: Commit**

```bash
git add src/lib/ai/ src/app/api/sentences/
git commit -m "feat: add AI sentence generation via Volcengine API"
```

---

## Task 10: TTS & Word-by-Word Highlighting

**Files:**
- Create: `src/hooks/useTTS.ts`
- Create: `src/hooks/useWordHighlight.ts`
- Create: `src/components/SentencePlayer.tsx`

**Step 1: Create TTS hook**

Create `src/hooks/useTTS.ts`:
```ts
"use client";
import { useState, useCallback, useRef } from "react";

interface UseTTSOptions {
  rate?: number;
  lang?: string; // "en-US" or "en-GB"
  onBoundary?: (charIndex: number) => void;
  onEnd?: () => void;
}

export function useTTS(options: UseTTSOptions = {}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const speak = useCallback((text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = options.lang || "en-US";
    utterance.rate = options.rate || 0.9;

    utterance.onboundary = (e) => {
      if (e.name === "word") options.onBoundary?.(e.charIndex);
    };
    utterance.onend = () => { setIsSpeaking(false); options.onEnd?.(); };
    utterance.onstart = () => setIsSpeaking(true);

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [options]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  return { speak, stop, isSpeaking };
}
```

**Step 2: Create word highlight hook**

Create `src/hooks/useWordHighlight.ts`:
```ts
"use client";
import { useState, useMemo } from "react";

export function useWordHighlight(sentence: string) {
  const [activeCharIndex, setActiveCharIndex] = useState(-1);

  const words = useMemo(() => {
    const result: { text: string; start: number; end: number }[] = [];
    const regex = /\S+/g;
    let match;
    while ((match = regex.exec(sentence)) !== null) {
      result.push({ text: match[0], start: match.index, end: match.index + match[0].length });
    }
    return result;
  }, [sentence]);

  const activeWordIndex = useMemo(() => {
    if (activeCharIndex < 0) return -1;
    return words.findIndex((w) => activeCharIndex >= w.start && activeCharIndex < w.end);
  }, [activeCharIndex, words]);

  return { words, activeWordIndex, setActiveCharIndex };
}
```

**Step 3: Create SentencePlayer component**

Create `src/components/SentencePlayer.tsx`:
- Displays sentence with word-by-word highlighting during TTS playback
- Target word (the vocabulary word) always shown in a distinct color (e.g., blue bold)
- Play button: starts TTS with boundary tracking
- During playback: current word highlighted in yellow background
- Chinese translation shown below (toggleable)

**Step 4: Test TTS and highlighting**

Run: `npm run dev`
- Create a test page that uses SentencePlayer with a sample sentence
- Verify words highlight in sequence during playback
- Test on both Chrome desktop and mobile (Chrome/Safari)

**Step 5: Commit**

```bash
git add src/hooks/ src/components/SentencePlayer.tsx
git commit -m "feat: add TTS playback with word-by-word highlighting"
```

---

## Task 11: Fragmented Learning Mode

**Files:**
- Create: `src/app/learn/[unitId]/page.tsx`
- Create: `src/components/learning/WordCard.tsx`
- Create: `src/components/learning/LearningSession.tsx`
- Create: `src/app/api/learn/[unitId]/route.ts`
- Create: `src/app/api/learn/progress/route.ts`

**Step 1: Create learning data API**

Create `src/app/api/learn/[unitId]/route.ts`:
- GET: returns unit data with all words, sentences, and user's progress
- For words without sentences, auto-triggers sentence generation
- Returns: `{ unit, words: [{ word, phonetic, definition, sentences, progress }] }`

**Step 2: Create progress API**

Create `src/app/api/learn/progress/route.ts`:
- POST: `{ wordId, status }` → update or create LearningProgress record
- Marks word as LEARNING when user starts studying it

**Step 3: Create WordCard component**

Create `src/components/learning/WordCard.tsx`:
- Full-screen card (mobile) or centered card (PC)
- Shows: word (large), phonetic, definition
- Below: SentencePlayer component for the example sentence
- "Next" button at bottom
- Swipe left to advance (mobile), right arrow key (PC)
- Progress indicator: "3 / 10"

**Step 4: Create LearningSession component**

Create `src/components/learning/LearningSession.tsx`:
- Manages the sequence of WordCards for a sub-unit
- Tracks which words have been viewed
- After last word: shows "All words learned! Start test?" with button to navigate to `/test/[unitId]`
- Calls progress API to mark words as LEARNING

**Step 5: Create learning page**

Create `src/app/learn/[unitId]/page.tsx`:
- Fetches unit data
- Renders LearningSession
- Shows loading skeleton while data loads
- Error state if unit not found

**Step 6: Add "Start Learning" entry from word list page**

Update word lists page: each unit shows a "Learn" button that navigates to `/learn/[unitId]`.

Create `src/app/wordlists/[id]/page.tsx`:
- Word list detail page showing all units
- Each unit card: name, word count, progress bar, "Learn" button

**Step 7: Test learning flow**

Run: `npm run dev`
- Navigate to IELTS word list → Unit 1 → Learn
- See word cards one by one with TTS
- Complete all words → see "Start test?" prompt

**Step 8: Commit**

```bash
git add src/app/learn/ src/components/learning/ src/app/api/learn/ src/app/wordlists/
git commit -m "feat: add fragmented learning mode with word cards and TTS"
```

---

## Task 12: Progressive Dictation Test

**Files:**
- Create: `src/app/test/[unitId]/page.tsx`
- Create: `src/components/test/DictationWord.tsx`
- Create: `src/components/test/DictationFillBlank.tsx`
- Create: `src/components/test/DictationSentence.tsx`
- Create: `src/components/test/TestSession.tsx`
- Create: `src/lib/text-comparison.ts`
- Create: `src/app/api/test/submit/route.ts`

**Step 1: Create text comparison utility**

Create `src/lib/text-comparison.ts`:
```ts
export function normalizeText(text: string): string {
  return text.toLowerCase().trim().replace(/[^\w\s]/g, "").replace(/\s+/g, " ");
}

export function compareWords(input: string, expected: string): boolean {
  return normalizeText(input) === normalizeText(expected);
}

export function compareSentence(input: string, expected: string): { score: number; total: number; wrong: string[] } {
  const inputWords = normalizeText(input).split(" ");
  const expectedWords = normalizeText(expected).split(" ");
  const wrong: string[] = [];

  let correct = 0;
  expectedWords.forEach((word, i) => {
    if (inputWords[i] === word) {
      correct++;
    } else {
      wrong.push(word);
    }
  });

  return { score: correct, total: expectedWords.length, wrong };
}
```

**Step 2: Write tests for text comparison**

Create `src/lib/__tests__/text-comparison.test.ts`:
```ts
import { compareWords, compareSentence, normalizeText } from "../text-comparison";

describe("compareWords", () => {
  it("matches exact", () => expect(compareWords("hello", "hello")).toBe(true));
  it("is case insensitive", () => expect(compareWords("Hello", "hello")).toBe(true));
  it("trims whitespace", () => expect(compareWords(" hello ", "hello")).toBe(true));
  it("rejects wrong", () => expect(compareWords("helo", "hello")).toBe(false));
});

describe("compareSentence", () => {
  it("scores correct words", () => {
    const result = compareSentence("I like cats", "I like cats");
    expect(result.score).toBe(3);
    expect(result.total).toBe(3);
  });
  it("identifies wrong words", () => {
    const result = compareSentence("I like dogs", "I like cats");
    expect(result.wrong).toContain("cats");
  });
});
```

Run: `npm test`
Expected: All tests pass.

**Step 3: Create Round 1 - Listen & Spell Words**

Create `src/components/test/DictationWord.tsx`:
- Play word pronunciation (TTS)
- Input field for user to type the word
- Submit button (or Enter key)
- Instant feedback: green check / red X with correct answer
- "Replay" button to hear word again
- Auto-advance after feedback (2s delay)

**Step 4: Create Round 2 - Sentence Fill-in-the-blank**

Create `src/components/test/DictationFillBlank.tsx`:
- Play sentence TTS
- Display sentence with learned word(s) replaced by `____`
- Input field for each blank
- Submit: compare filled words with originals
- Show feedback with correct answers highlighted

**Step 5: Create Round 3 - Full Sentence Dictation**

Create `src/components/test/DictationSentence.tsx`:
- Play sentence TTS
- Textarea for user to type full sentence
- Submit: compare using `compareSentence()`
- Show diff: correct words in green, wrong/missing in red
- Display correct sentence below for reference

**Step 6: Create TestSession component**

Create `src/components/test/TestSession.tsx`:
- Manages the 3 rounds sequentially
- Round 1: all words from the sub-unit → scores
- Round 2: fill-in-the-blank for each sentence → scores
- Round 3: full sentence dictation → scores
- After all rounds: show summary (total score, star rating 1-3)
- Star rating: <60% = 1 star, 60-90% = 2 stars, >90% = 3 stars
- Button to "Continue to Review" or "Retry"

**Step 7: Create test submission API**

Create `src/app/api/test/submit/route.ts`:
- POST: `{ unitId, type, score, total, details }` → save TestResult
- Also triggers mistake creation for wrong answers (Task 15)
- Returns: `{ testResult, stars }`

**Step 8: Create test page**

Create `src/app/test/[unitId]/page.tsx`:
- Fetches unit data (only words with status LEARNING or MASTERED)
- Renders TestSession
- Handles navigation back to word list after completion

**Step 9: Test dictation flow**

Run: `npm run dev`
- Complete a learning session first
- Navigate to test → complete all 3 rounds
- Verify scoring and star rating

**Step 10: Commit**

```bash
git add src/app/test/ src/components/test/ src/lib/text-comparison.ts src/lib/__tests__/text-comparison.test.ts src/app/api/test/
git commit -m "feat: add progressive dictation test with 3 rounds"
```

---

## Task 13: Chinese-to-English Translation (Unit Summary)

**Files:**
- Create: `src/app/review/[unitId]/page.tsx`
- Create: `src/components/review/TranslationChallenge.tsx`
- Create: `src/components/review/TranslationResult.tsx`
- Create: `src/lib/translation-scorer.ts`
- Create: `src/app/api/review/submit/route.ts`

**Step 1: Create translation scorer**

Create `src/lib/translation-scorer.ts`:
```ts
import { normalizeText } from "./text-comparison";

export interface TranslationScore {
  score: number;       // 0-100
  matchedKeywords: string[];
  missedKeywords: string[];
  feedback: string;
}

export function scoreTranslation(
  userAnswer: string,
  referenceEnglish: string,
  targetWord: string
): TranslationScore {
  const userNorm = normalizeText(userAnswer);
  const refWords = normalizeText(referenceEnglish).split(" ");

  // Key words = content words (exclude common stop words)
  const stopWords = new Set(["a", "an", "the", "is", "are", "was", "were", "in", "on", "at", "to", "for", "of", "and", "or", "but"]);
  const keywords = refWords.filter((w) => !stopWords.has(w));

  const matched = keywords.filter((kw) => userNorm.includes(kw));
  const missed = keywords.filter((kw) => !userNorm.includes(kw));

  // Target word must be present for a passing score
  const hasTargetWord = userNorm.includes(normalizeText(targetWord));

  let score = Math.round((matched.length / keywords.length) * 100);
  if (!hasTargetWord) score = Math.min(score, 40);

  return {
    score,
    matchedKeywords: matched,
    missedKeywords: missed,
    feedback: score >= 80 ? "Excellent!" : score >= 60 ? "Good, but some key words are missing." : "Keep practicing!",
  };
}
```

**Step 2: Write tests for translation scorer**

Create `src/lib/__tests__/translation-scorer.test.ts` with tests for:
- Perfect match → score ~100
- Missing target word → score ≤ 40
- Partial match → proportional score
- Case insensitive matching

Run: `npm test`
Expected: All tests pass.

**Step 3: Create TranslationChallenge component**

Create `src/components/review/TranslationChallenge.tsx`:
- Shows Chinese sentence prominently
- Textarea for English translation input
- "Submit" button
- Character count hint
- Progress indicator: "Sentence 3/10"

**Step 4: Create TranslationResult component**

Create `src/components/review/TranslationResult.tsx`:
- Shows user's answer vs reference answer side by side
- Matched keywords highlighted in green
- Missed keywords highlighted in red in the reference
- Score display
- "Next" button

**Step 5: Create review submission API**

Create `src/app/api/review/submit/route.ts`:
- POST: `{ unitId, answers: [{ sentenceId, userAnswer }] }`
- Scores each answer using translation scorer
- Saves TestResult with type TRANSLATION
- Creates mistakes for words scored below threshold
- Returns: `{ results, totalScore, stars }`

**Step 6: Create review page**

Create `src/app/review/[unitId]/page.tsx`:
- Fetches all sentences from the unit
- Shows TranslationChallenge one by one
- After all sentences: summary with total score, stars, weak words
- Button to "Back to Word List" or "Practice Mistakes"

**Step 7: Test translation flow**

Run: `npm run dev`
- Complete learning + test for a unit
- Navigate to review → translate all sentences
- Verify scoring and comparison display

**Step 8: Commit**

```bash
git add src/app/review/ src/components/review/ src/lib/translation-scorer.ts src/lib/__tests__/translation-scorer.test.ts src/app/api/review/
git commit -m "feat: add Chinese-to-English translation review"
```

---

## Task 14: Spaced Repetition System

**Files:**
- Create: `src/lib/spaced-repetition.ts`
- Create: `src/app/api/daily-review/route.ts`
- Create: `src/app/daily-review/page.tsx`
- Create: `src/components/review/ReviewSession.tsx`

**Step 1: Implement SM-2 algorithm**

Create `src/lib/spaced-repetition.ts`:
```ts
interface SM2Result {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewAt: Date;
}

export function sm2(
  quality: number,  // 0-5 (0=wrong, 5=perfect)
  prevEaseFactor: number,
  prevInterval: number,
  prevRepetitions: number
): SM2Result {
  let easeFactor = prevEaseFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  easeFactor = Math.max(1.3, easeFactor);

  let interval: number;
  let repetitions: number;

  if (quality < 3) {
    // Reset on failure
    interval = 1;
    repetitions = 0;
  } else {
    repetitions = prevRepetitions + 1;
    if (repetitions === 1) interval = 1;
    else if (repetitions === 2) interval = 6;
    else interval = Math.round(prevInterval * easeFactor);
  }

  const nextReviewAt = new Date();
  nextReviewAt.setDate(nextReviewAt.getDate() + interval);

  return { easeFactor, interval, repetitions, nextReviewAt };
}
```

**Step 2: Write tests for SM-2**

Create `src/lib/__tests__/spaced-repetition.test.ts`:
```ts
import { sm2 } from "../spaced-repetition";

describe("sm2", () => {
  it("sets interval to 1 day on first correct review", () => {
    const result = sm2(4, 2.5, 0, 0);
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(1);
  });

  it("sets interval to 6 days on second correct review", () => {
    const result = sm2(4, 2.5, 1, 1);
    expect(result.interval).toBe(6);
  });

  it("resets on failure", () => {
    const result = sm2(1, 2.5, 6, 2);
    expect(result.interval).toBe(1);
    expect(result.repetitions).toBe(0);
  });

  it("never lets ease factor go below 1.3", () => {
    const result = sm2(0, 1.3, 1, 1);
    expect(result.easeFactor).toBeGreaterThanOrEqual(1.3);
  });
});
```

Run: `npm test`
Expected: All tests pass.

**Step 3: Create daily review API**

Create `src/app/api/daily-review/route.ts`:
- GET: returns words due for review today (`nextReviewAt <= now`)
- POST: `{ wordId, quality }` → run SM-2 → update LearningProgress

**Step 4: Create ReviewSession component**

Create `src/components/review/ReviewSession.tsx`:
- Shows word card with definition hidden
- User taps to reveal definition
- Rate: "Forgot" (quality=1), "Hard" (quality=3), "Good" (quality=4), "Easy" (quality=5)
- Updates progress via API
- Shows count: "5 words remaining"

**Step 5: Create daily review page**

Create `src/app/daily-review/page.tsx`:
- Fetches due words from API
- If no words due: "All caught up! No reviews today."
- If words due: renders ReviewSession
- After completion: summary of reviewed words

**Step 6: Test review system**

Run: `npm run dev`
- Learn some words → they should have `nextReviewAt` set
- Manually adjust `nextReviewAt` in DB to past date
- Navigate to `/daily-review` → review words → verify intervals update

**Step 7: Commit**

```bash
git add src/lib/spaced-repetition.ts src/lib/__tests__/spaced-repetition.test.ts src/app/api/daily-review/ src/app/daily-review/ src/components/review/ReviewSession.tsx
git commit -m "feat: add spaced repetition review with SM-2 algorithm"
```

---

## Task 15: Mistake Notebook

**Files:**
- Create: `src/app/mistakes/page.tsx`
- Create: `src/components/mistakes/MistakeList.tsx`
- Create: `src/components/mistakes/MistakePractice.tsx`
- Create: `src/app/api/mistakes/route.ts`

**Step 1: Create mistakes API**

Create `src/app/api/mistakes/route.ts`:
- GET: returns user's unresolved mistakes, grouped by type
- POST: `{ wordId, type, wrongAnswer, correctAnswer }` → create mistake
- PATCH: `{ mistakeId, correct }` → increment consecutiveCorrect or reset; resolve if consecutiveCorrect >= 3

**Step 2: Integrate mistake creation into test/review APIs**

Update `src/app/api/test/submit/route.ts`:
- After scoring, create Mistake records for wrong answers
- Type mapping: Round 1 → SPELLING, Round 2 → LISTENING, Round 3 → LISTENING

Update `src/app/api/review/submit/route.ts`:
- Create Mistake records for translations scored below 60
- Type: TRANSLATION

**Step 3: Create MistakeList component**

Create `src/components/mistakes/MistakeList.tsx`:
- Tabs: All / Spelling / Listening / Translation
- Each mistake card: word, wrong answer, correct answer, error count
- Sort by most errors first
- "Practice" button

**Step 4: Create MistakePractice component**

Create `src/components/mistakes/MistakePractice.tsx`:
- Reuses DictationWord for SPELLING mistakes
- Reuses DictationFillBlank for LISTENING mistakes
- Reuses TranslationChallenge for TRANSLATION mistakes
- After each answer, calls PATCH API to update consecutiveCorrect
- Shows progress: resolved vs remaining

**Step 5: Create mistakes page**

Create `src/app/mistakes/page.tsx`:
- Shows MistakeList by default
- "Practice All Mistakes" button → enters MistakePractice mode
- Stats at top: total mistakes, resolved, remaining

**Step 6: Test mistake flow**

Run: `npm run dev`
- Intentionally answer wrong in dictation test
- Navigate to `/mistakes` → see mistakes listed
- Practice → answer correctly 3 times → mistake resolved

**Step 7: Commit**

```bash
git add src/app/mistakes/ src/components/mistakes/ src/app/api/mistakes/
git commit -m "feat: add mistake notebook with auto-collect and practice"
```

---

## Task 16: XP System & Streak Counter

**Files:**
- Create: `src/lib/xp.ts`
- Create: `src/app/api/user/xp/route.ts`
- Create: `src/app/api/user/streak/route.ts`
- Create: `src/components/XPDisplay.tsx`
- Create: `src/components/StreakBadge.tsx`

**Step 1: Define XP rules**

Create `src/lib/xp.ts`:
```ts
export const XP_RULES = {
  COMPLETE_LEARNING_UNIT: 10,
  DICTATION_PER_CORRECT: 2,
  DICTATION_PERFECT: 20,        // bonus for 100% in a round
  TRANSLATION_PER_CORRECT: 3,
  TRANSLATION_PERFECT: 25,
  DAILY_REVIEW_PER_WORD: 1,
  DAILY_LOGIN: 5,
};

export function calculateStars(scorePercent: number): number {
  if (scorePercent >= 90) return 3;
  if (scorePercent >= 60) return 2;
  return 1;
}
```

**Step 2: Create XP API**

Create `src/app/api/user/xp/route.ts`:
- POST: `{ action, amount? }` → add XP to user
- GET: returns user's current XP

**Step 3: Create streak API**

Create `src/app/api/user/streak/route.ts`:
- POST: called on each learning action → checks if lastActiveDate is yesterday or today
  - Yesterday → increment streakDays, update lastActiveDate
  - Today → no change
  - Older → reset streakDays to 1
- GET: returns current streak

**Step 4: Integrate XP awarding into existing APIs**

Add XP calls to:
- Learning completion (Task 11 API)
- Test submission (Task 12 API)
- Review submission (Task 13 API)
- Daily review (Task 14 API)

**Step 5: Create display components**

Create `src/components/XPDisplay.tsx`: shows XP with a small icon
Create `src/components/StreakBadge.tsx`: shows streak days with fire icon

**Step 6: Add to navigation/dashboard**

Add XP and streak displays to the NavBar/BottomTabs area.

**Step 7: Commit**

```bash
git add src/lib/xp.ts src/app/api/user/ src/components/XPDisplay.tsx src/components/StreakBadge.tsx
git commit -m "feat: add XP system and streak counter"
```

---

## Task 17: Dashboard Page

**Files:**
- Create: `src/app/(main)/page.tsx` (or update `src/app/page.tsx`)
- Create: `src/components/dashboard/ReviewReminder.tsx`
- Create: `src/components/dashboard/ProgressOverview.tsx`
- Create: `src/components/dashboard/RecentActivity.tsx`
- Create: `src/app/api/dashboard/route.ts`

**Step 1: Create dashboard API**

Create `src/app/api/dashboard/route.ts`:
- GET: returns aggregated dashboard data:
  - `dueReviewCount`: words due for review today
  - `streakDays`: current streak
  - `xp`: total XP
  - `wordListProgress`: array of { wordListName, learned, total, percentComplete }
  - `recentTests`: last 5 test results with scores
  - `level`: user's current level

**Step 2: Create ReviewReminder component**

Shows prominent banner if there are words due for review:
- "You have **12 words** to review today!"
- Button: "Start Review" → navigates to `/daily-review`
- If none due: "All caught up! Great job!"

**Step 3: Create ProgressOverview component**

- Current level badge (Beginner/Intermediate/Advanced)
- XP and streak display
- For each word list: progress bar with % and numbers (e.g., "45/100 words learned")

**Step 4: Create RecentActivity component**

- Shows last 5 test/review results
- Each: date, type, score, stars

**Step 5: Compose dashboard page**

Assemble all components on the dashboard page:
- Mobile: stacked vertically
- PC: 2-column grid layout

**Step 6: Add redirect for new users**

If user hasn't completed assessment → redirect to `/assessment`
If user has no word lists → show "Get Started" section with link to word lists

**Step 7: Test dashboard**

Run: `npm run dev`
- Verify all sections render with data
- Test empty states (new user, no reviews)
- Test responsive layout on mobile and PC

**Step 8: Commit**

```bash
git add src/app/ src/components/dashboard/ src/app/api/dashboard/
git commit -m "feat: add dashboard with review reminder, progress, and activity"
```

---

## Task 18: Responsive Polish & Final Integration

**Files:**
- Modify: various component files for responsive tweaks
- Create: `src/app/settings/page.tsx`
- Create: `src/app/api/user/settings/route.ts`

**Step 1: Create settings page**

Create `src/app/settings/page.tsx`:
- Change English level manually
- Toggle TTS accent (American/British)
- Adjust learning unit size (words per sub-unit)
- Logout button

Create `src/app/api/user/settings/route.ts`:
- GET/PUT: read and update user settings JSON field

**Step 2: Mobile responsive audit**

Check and fix all pages at 375px width (iPhone SE):
- Cards should be full width
- Text sizes appropriate
- Buttons have minimum 44px tap targets
- No horizontal overflow
- Input fields don't zoom on focus (set font-size ≥ 16px)

**Step 3: PC layout enhancements**

Check and enhance at 1280px+ width:
- Dashboard uses 2-column grid
- Word list page shows cards in grid
- Learning cards centered with max-width
- Test pages centered with comfortable reading width

**Step 4: Keyboard navigation**

Add keyboard shortcuts for PC:
- Left/Right arrows in learning mode
- Enter to submit in test mode
- Space to play TTS

**Step 5: Loading states**

Add loading skeletons to all pages that fetch data:
- Dashboard
- Word lists
- Learning session
- Test session

**Step 6: Error states**

Add error boundaries and fallback UI:
- API errors → "Something went wrong. Try again."
- 404 → "Page not found"
- No data → appropriate empty states

**Step 7: Full integration test**

Test the complete user journey:
1. Register → Assessment → Dashboard
2. Browse built-in IELTS list → Add to my lists
3. Import custom Excel word list
4. Learn Unit 1 (fragmented mode) → Complete all word cards
5. Dictation test → Complete 3 rounds → See stars
6. Chinese-to-English review → Complete
7. Check mistakes → Practice mistakes
8. Next day: Daily review → Review due words
9. Check dashboard → Progress updates
10. Settings → Change level

**Step 8: Commit**

```bash
git add .
git commit -m "feat: add settings page, responsive polish, and loading states"
```

---

## Summary

| Task | Description | Key Deliverable |
|------|-------------|-----------------|
| 1 | Project Scaffold | Next.js + TailwindCSS setup |
| 2 | Database Schema | Prisma models for all entities |
| 3 | Authentication | Register/login with NextAuth.js |
| 4 | Navigation | Responsive nav + route protection |
| 5 | Assessment | Level determination test |
| 6 | Excel Import - Backend | Excel parser + import API |
| 7 | Excel Import - UI | Upload + preview + confirm flow |
| 8 | Built-in Word List | IELTS core vocabulary seed |
| 9 | AI Sentence Generation | Volcengine integration |
| 10 | TTS & Highlighting | Web Speech API + word sync |
| 11 | Learning Mode | Word cards with TTS |
| 12 | Dictation Test | 3-round progressive test |
| 13 | Translation Review | Chinese-to-English scoring |
| 14 | Spaced Repetition | SM-2 algorithm + daily review |
| 15 | Mistake Notebook | Auto-collect + practice |
| 16 | XP & Streak | Points and streak tracking |
| 17 | Dashboard | Progress overview homepage |
| 18 | Responsive Polish | Mobile/PC final adjustments |
