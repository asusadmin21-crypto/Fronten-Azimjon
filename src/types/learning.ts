export type Language = 'uz' | 'ru' | 'en';

export type LocalizedText = Record<Language, string>;

export type TrackId = 'html' | 'css' | 'javascript' | 'dom' | 'react' | 'backend';

export type AppSection =
  | 'curriculum' | 'handbook'
  | 'simulations'
  | 'codelab'
  | 'trainer'
  | 'search'
  | 'admin';

export interface LessonCheck {
  question: LocalizedText;
  options: Record<Language, [string, string, string]>;
  correctIndex: 0 | 1 | 2;
  explanation: LocalizedText;
}

export interface Lesson {
  id: string;
  trackId: TrackId;
  number: string;
  durationMinutes: number;
  level: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  mentalModel: LocalizedText;
  rules: Record<Language, [string, string, string]>;
  antiPatternLabel: LocalizedText;
  antiPatternCode: string;
  productionLabel: LocalizedText;
  productionCode: string;
  check: LessonCheck;
}

export interface Track {
  id: TrackId;
  order: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  focusArea: LocalizedText;
}

export interface GlossaryItem {
  id: string;
  trackId: TrackId;
  stage: 'beginner' | 'intermediate' | 'advanced';
  syntax: string;
  purpose: LocalizedText;
  example: string;
}

export interface CodeChallenge {
  id: string;
  trackId: TrackId;
  number: string;
  title: LocalizedText;
  objective: LocalizedText;
  hint: LocalizedText;
  starterHtml: string;
  starterCss: string;
  starterJs: string;
  solutionJs: string;
  testScript: string;
  testSummary: LocalizedText;
}

export interface ExamQuestion {
  id: string;
  trackId: TrackId;
  difficulty: LocalizedText;
  question: LocalizedText;
  codeSnippet?: string;
  options: Record<Language, [string, string, string, string]>;
  correctIndex: 0 | 1 | 2 | 3;
  explanation: LocalizedText;
}
