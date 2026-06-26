export interface SpeakingQuestion {
  id: string;
  part: 1 | 2 | 3;
  topic: string;
  question: string;
  hints?: string[];
}

export interface WritingQuestion {
  id: string;
  type: "task1" | "task2";
  topic: string;
  question: string;
}

export const speakingQuestions: SpeakingQuestion[] = [
  {
    id: "s1-1",
    part: 2,
    topic: "人物",
    question: "Describe a person you enjoy studying/working with.",
    hints: [
      "Who this person is",
      "How you knew him/her",
      "What you usually do together",
      "And explain why you enjoy studying/working with him/her",
    ],
  },
  {
    id: "s1-2",
    part: 2,
    topic: "地点",
    question: "Describe a place you visited that had a lot of noise.",
    hints: [
      "Where it was",
      "Why there was a lot of noise",
      "What you did when you heard the noise",
      "And explain how you felt about it",
    ],
  },
  {
    id: "s1-3",
    part: 2,
    topic: "经历",
    question: "Describe a time when you received good service in a shop or a restaurant.",
    hints: [
      "When and where it happened",
      "Who served you",
      "What you bought",
      "And explain why you think the service was good",
    ],
  },
  {
    id: "s1-4",
    part: 2,
    topic: "物品",
    question: "Describe a piece of technology that you find useful.",
    hints: [
      "What it is",
      "When you started using it",
      "How often you use it",
      "And explain why you find it useful",
    ],
  },
];

export const writingQuestions: WritingQuestion[] = [
  {
    id: "w1",
    type: "task2",
    topic: "科技",
    question:
      "Some people think that the best way to reduce crime is to give longer prison sentences. Others believe there are better alternatives. Discuss both views and give your opinion.",
  },
  {
    id: "w2",
    type: "task2",
    topic: "环境",
    question:
      "In many cities, plastic bags are the main source of pollution. What problems does this cause and what can be done to solve them?",
  },
  {
    id: "w3",
    type: "task2",
    topic: "工作",
    question:
      "More and more people are working from home rather than at the office. Do you think this is a positive or negative development?",
  },
];

export const sampleStory =
  "My colleague Alex is the person I enjoy working with the most. We met two years ago when I joined the marketing team. Alex is very patient and always explains things clearly. Whenever I face a difficult task, he breaks it down into small steps. We usually collaborate on campaign planning and data analysis. I enjoy working with him because he creates a relaxed atmosphere and encourages everyone to share ideas.";

export const ieltsSpeakingBands = [
  {
    band: 7,
    description:
      "Speaks at length without noticeable effort. Uses a range of connectives and discourse markers flexibly. Some flexibility in paraphrasing.",
  },
  {
    band: 6,
    description:
      "Willing to speak at length, though may lose coherence at times. Uses a range of connectives but not always appropriately.",
  },
  {
    band: 5,
    description:
      "Produces basic sentence forms with reasonable accuracy. Uses a limited range of vocabulary but this is minimally adequate.",
  },
];

export const ieltsWritingBands = [
  {
    criterion: "Task Response (TR)",
    focus: "是否完整回答题目，观点是否清晰，论证是否充分",
  },
  {
    criterion: "Coherence and Cohesion (CC)",
    focus: "文章结构、段落衔接、逻辑连贯",
  },
  {
    criterion: "Lexical Resource (LR)",
    focus: "词汇丰富度、搭配准确性、拼写",
  },
  {
    criterion: "Grammatical Range and Accuracy (GRA)",
    focus: "句式多样性、语法错误",
  },
];

export const topicCategories = [
  { id: "people", name: "人物", icon: "👤" },
  { id: "place", name: "地点", icon: "📍" },
  { id: "experience", name: "经历", icon: "🎒" },
  { id: "object", name: "物品", icon: "📱" },
  { id: "technology", name: "科技", icon: "💻" },
  { id: "environment", name: "环境", icon: "🌱" },
  { id: "work", name: "工作", icon: "💼" },
  { id: "education", name: "教育", icon: "📚" },
];

export const weakPoints = [
  { name: "口语流利度", score: 65, fullMark: 100 },
  { name: "口语词汇", score: 55, fullMark: 100 },
  { name: "口语语法", score: 60, fullMark: 100 },
  { name: "写作任务回应", score: 50, fullMark: 100 },
  { name: "写作逻辑连贯", score: 58, fullMark: 100 },
  { name: "写作词汇", score: 52, fullMark: 100 },
  { name: "写作语法", score: 60, fullMark: 100 },
];
