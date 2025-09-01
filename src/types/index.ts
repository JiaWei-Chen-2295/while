// 导航类型定义
export type RootStackParamList = {
  Home: undefined;
  WordList: undefined;
  WordDetail: { wordId: string };
  Quiz: undefined;
  Settings: undefined;
};

export type BottomTabParamList = {
  HomeTab: undefined;
  StudyTab: undefined;
  ProgressTab: undefined;
  ProfileTab: undefined;
};

// 单词相关类型
export interface Word {
  id: string;
  word: string;
  pronunciation: string;
  definition: string;
  example: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  createdAt: Date;
  lastReviewed?: Date;
  reviewCount: number;
  correctCount: number;
}

// 用户学习进度类型
export interface StudyProgress {
  totalWords: number;
  learnedWords: number;
  reviewWords: number;
  streakDays: number;
  lastStudyDate: Date;
}

// 测验类型
export interface Quiz {
  id: string;
  type: 'multiple_choice' | 'fill_blank' | 'pronunciation';
  question: string;
  options?: string[];
  correctAnswer: string;
  word: Word;
}