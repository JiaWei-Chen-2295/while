// 单词标签枚举
export enum WordTag {
  FAMILIAR = 'familiar',      // 熟悉
  UNFAMILIAR = 'unfamiliar',  // 不熟悉
  UNKNOWN = 'unknown'         // 不认识
}

// 单词接口
export interface Word {
  id: string;
  english: string;           // 英文
  chinese: string;           // 中文含义
  forms?: string;            // 常见形式
  phonetic?: string;         // 音标
  tag: WordTag;              // 标签
  studyCount: number;        // 刷过次数
  testCount: number;         // 检验次数
  lastStudied?: Date;        // 最后学习时间
  lastTested?: Date;         // 最后检验时间
  wordBookId: string;        // 所属单词库ID
  createdAt: Date;           // 创建时间
  updatedAt: Date;           // 更新时间
}

// 单词库接口
export interface WordBook {
  id: string;
  name: string;              // 单词库名称
  description?: string;      // 描述
  isPreset: boolean;         // 是否为预设单词库
  totalWords: number;        // 总单词数
  studiedWords: number;      // 已学习单词数
  currentRound: number;      // 当前刷词轮次
  unknownWordsInRound: number; // 本轮不会的单词数
  createdAt: Date;           // 创建时间
  updatedAt: Date;           // 更新时间
}

// 学习统计接口
export interface StudyStats {
  totalTime: number;         // 总学习时间（秒）
  todayTime: number;         // 今日学习时间（秒）
  totalWords: number;        // 总学习单词数
  todayWords: number;        // 今日学习单词数
  familiarWords: number;     // 熟悉单词数
  unfamiliarWords: number;   // 不熟悉单词数
  unknownWords: number;      // 不认识单词数
  averageAccuracy: number;   // 平均正确率
}

// 导入单词数据接口
export interface ImportWordData {
  english: string;
  chinese: string;
  forms?: string;
  phonetic?: string;
}

// 数据库操作结果
export interface DatabaseResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}
