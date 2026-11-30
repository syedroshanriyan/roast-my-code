export type RoastMode = 'savage' | 'balanced' | 'mentor';

export type FindingSeverity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';

export type FindingCategory =
  | 'Correctness'
  | 'Readability'
  | 'Maintainability'
  | 'Performance'
  | 'Complexity'
  | 'Best practices';

export interface AnalysisFinding {
  id: string;
  title: string;
  category: FindingCategory;
  severity: FindingSeverity;
  lineStart: number | null;
  lineEnd: number | null;
  explanation: string;
  impact: string;
  recommendation: string;
  suggestedFix?: string;
  isConfirmedStatic?: boolean;
}

export interface CategoryScores {
  correctness: number;    // out of 30
  readability: number;    // out of 20
  maintainability: number;// out of 20
  performance: number;    // out of 15
  bestPractices: number;  // out of 15
}

export interface AnalysisReport {
  id: string;
  userId: string;
  language: string;
  sourceCode: string;
  roastMode: RoastMode;
  qualityScore: number;   // 0 - 100
  summary: string;
  roast: string;
  categoryScores: CategoryScores;
  findings: AnalysisFinding[];
  improvements: string[];
  refactoredCode: string;
  refactoringExplanation: string;
  status: 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UsageStatus {
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  resetAt: string;
}

export interface SupportedLanguage {
  id: string;
  name: string;
  extension: string;
  placeholder: string;
  sampleCode: string;
}
