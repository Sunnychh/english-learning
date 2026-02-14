export interface AssessmentQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
}

export const assessmentQuestions: AssessmentQuestion[] = [
  // 初级 (1-5): 基础词汇、简单语法
  {
    id: 1,
    question: 'What is the meaning of "happy"?',
    options: ["悲伤的", "快乐的", "愤怒的", "疲倦的"],
    correctIndex: 1,
    level: "BEGINNER",
  },
  {
    id: 2,
    question: "She ___ to school every day.",
    options: ["go", "goes", "going", "gone"],
    correctIndex: 1,
    level: "BEGINNER",
  },
  {
    id: 3,
    question: 'Which word means "big"?',
    options: ["small", "tiny", "large", "narrow"],
    correctIndex: 2,
    level: "BEGINNER",
  },
  {
    id: 4,
    question: "I ___ a student.",
    options: ["is", "am", "are", "be"],
    correctIndex: 1,
    level: "BEGINNER",
  },
  {
    id: 5,
    question: "There are five ___ on the table.",
    options: ["book", "books", "bookes", "booking"],
    correctIndex: 1,
    level: "BEGINNER",
  },

  // 中级 (6-10): 短语动词、复杂语法
  {
    id: 6,
    question: 'What does "look forward to" mean?',
    options: ["回顾", "向前看", "期待", "关注"],
    correctIndex: 2,
    level: "INTERMEDIATE",
  },
  {
    id: 7,
    question: "If I ___ you, I would accept the offer.",
    options: ["am", "was", "were", "be"],
    correctIndex: 2,
    level: "INTERMEDIATE",
  },
  {
    id: 8,
    question: "The report ___ by the time you arrive.",
    options: [
      "will finish",
      "will be finished",
      "will have been finished",
      "finishes",
    ],
    correctIndex: 2,
    level: "INTERMEDIATE",
  },
  {
    id: 9,
    question: 'Choose the correct sentence:',
    options: [
      "He suggested to go home.",
      "He suggested going home.",
      "He suggested go home.",
      "He suggested for going home.",
    ],
    correctIndex: 1,
    level: "INTERMEDIATE",
  },
  {
    id: 10,
    question: 'The word "ubiquitous" is closest in meaning to:',
    options: ["rare", "everywhere", "unique", "dangerous"],
    correctIndex: 1,
    level: "INTERMEDIATE",
  },

  // 高级 (11-15): 习语、复杂结构
  {
    id: 11,
    question: '"To burn the midnight oil" means:',
    options: ["浪费资源", "熬夜工作", "点灯", "紧张不安"],
    correctIndex: 1,
    level: "ADVANCED",
  },
  {
    id: 12,
    question:
      "Not until the meeting ended ___ the importance of the decision.",
    options: [
      "did I realize",
      "I realized",
      "I did realize",
      "realized I",
    ],
    correctIndex: 0,
    level: "ADVANCED",
  },
  {
    id: 13,
    question: 'The word "ameliorate" means:',
    options: ["恶化", "改善", "消除", "分析"],
    correctIndex: 1,
    level: "ADVANCED",
  },
  {
    id: 14,
    question:
      "The phenomenon, ___ has been widely documented, remains poorly understood.",
    options: ["that", "which", "what", "whom"],
    correctIndex: 1,
    level: "ADVANCED",
  },
  {
    id: 15,
    question: '"A Pyrrhic victory" refers to:',
    options: [
      "一场辉煌的胜利",
      "代价惨重的胜利",
      "意外的胜利",
      "团队的胜利",
    ],
    correctIndex: 1,
    level: "ADVANCED",
  },
];

export function calculateLevel(answers: number[]): {
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  score: number;
} {
  let score = 0;
  assessmentQuestions.forEach((q, i) => {
    if (answers[i] === q.correctIndex) {
      if (q.level === "BEGINNER") score += 1;
      else if (q.level === "INTERMEDIATE") score += 2;
      else score += 3;
    }
  });

  let level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  if (score < 10) level = "BEGINNER";
  else if (score <= 20) level = "INTERMEDIATE";
  else level = "ADVANCED";

  return { level, score };
}
