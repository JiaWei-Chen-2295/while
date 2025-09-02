import AsyncStorage from '@react-native-async-storage/async-storage';
import { Word, WordBook, WordTag, DatabaseResult } from '../types/word';

// 数据库键名常量
const STORAGE_KEYS = {
  WORDS: '@words',
  WORDBOOKS: '@wordbooks',
  STATS: '@stats',
  SETTINGS: '@settings'
};

// 生成唯一ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// 数据库服务类
export class DatabaseService {
  // 初始化数据库（创建默认单词库）
  static async initialize(): Promise<DatabaseResult> {
    try {
      const existingBooks = await this.getAllWordBooks();
      if (existingBooks.success && existingBooks.data && existingBooks.data.length === 0) {
        // 创建默认单词库
        const defaultBook: WordBook = {
          id: generateId(),
          name: '默认单词库',
          description: '系统默认单词库',
          isPreset: true,
          totalWords: 0,
          studiedWords: 0,
          currentRound: 1,
          unknownWordsInRound: 0,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        await this.saveWordBook(defaultBook);
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // === 单词操作 ===
  
  // 获取所有单词
  static async getAllWords(): Promise<DatabaseResult<Word[]>> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.WORDS);
      const words = data ? JSON.parse(data) : [];
      // 转换日期字符串为Date对象
      const wordsWithDates = words.map((word: any) => ({
        ...word,
        lastStudied: word.lastStudied ? new Date(word.lastStudied) : undefined,
        lastTested: word.lastTested ? new Date(word.lastTested) : undefined,
        createdAt: new Date(word.createdAt),
        updatedAt: new Date(word.updatedAt)
      }));
      return { success: true, data: wordsWithDates };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 根据单词库ID获取单词
  static async getWordsByBookId(wordBookId: string): Promise<DatabaseResult<Word[]>> {
    try {
      const result = await this.getAllWords();
      if (!result.success || !result.data) {
        return result;
      }
      const filteredWords = result.data.filter(word => word.wordBookId === wordBookId);
      return { success: true, data: filteredWords };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 保存单词
  static async saveWord(word: Word): Promise<DatabaseResult> {
    try {
      const result = await this.getAllWords();
      if (!result.success) return result;
      
      const words = result.data || [];
      const existingIndex = words.findIndex(w => w.id === word.id);
      
      if (existingIndex >= 0) {
        words[existingIndex] = { ...word, updatedAt: new Date() };
      } else {
        words.push({ ...word, createdAt: new Date(), updatedAt: new Date() });
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(words));
      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 删除单词
  static async deleteWord(wordId: string): Promise<DatabaseResult> {
    try {
      const result = await this.getAllWords();
      if (!result.success || !result.data) return result;
      
      const words = result.data.filter(word => word.id !== wordId);
      await AsyncStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(words));
      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // === 单词库操作 ===
  
  // 获取所有单词库
  static async getAllWordBooks(): Promise<DatabaseResult<WordBook[]>> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.WORDBOOKS);
      const books = data ? JSON.parse(data) : [];
      const booksWithDates = books.map((book: any) => ({
        ...book,
        createdAt: new Date(book.createdAt),
        updatedAt: new Date(book.updatedAt)
      }));
      return { success: true, data: booksWithDates };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 保存单词库
  static async saveWordBook(wordBook: WordBook): Promise<DatabaseResult> {
    try {
      const result = await this.getAllWordBooks();
      if (!result.success) return result;
      
      const books = result.data || [];
      const existingIndex = books.findIndex(b => b.id === wordBook.id);
      
      if (existingIndex >= 0) {
        books[existingIndex] = { ...wordBook, updatedAt: new Date() };
      } else {
        books.push({ ...wordBook, createdAt: new Date(), updatedAt: new Date() });
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.WORDBOOKS, JSON.stringify(books));
      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 删除单词库
  static async deleteWordBook(bookId: string): Promise<DatabaseResult> {
    try {
      // 删除单词库
      const booksResult = await this.getAllWordBooks();
      if (!booksResult.success || !booksResult.data) return booksResult;
      
      const books = booksResult.data.filter(book => book.id !== bookId);
      await AsyncStorage.setItem(STORAGE_KEYS.WORDBOOKS, JSON.stringify(books));
      
      // 删除该单词库下的所有单词
      const wordsResult = await this.getAllWords();
      if (wordsResult.success && wordsResult.data) {
        const words = wordsResult.data.filter(word => word.wordBookId !== bookId);
        await AsyncStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(words));
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // === 统计操作 ===
  
  // 更新单词学习状态
  static async updateWordStudy(wordId: string, tag?: WordTag): Promise<DatabaseResult> {
    try {
      const result = await this.getAllWords();
      if (!result.success || !result.data) return result;
      
      const words = result.data;
      const wordIndex = words.findIndex(w => w.id === wordId);
      
      if (wordIndex >= 0) {
        words[wordIndex] = {
          ...words[wordIndex],
          studyCount: words[wordIndex].studyCount + 1,
          lastStudied: new Date(),
          tag: tag || words[wordIndex].tag,
          updatedAt: new Date()
        };
        
        await AsyncStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(words));
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 更新单词检验状态
  static async updateWordTest(wordId: string, tag: WordTag): Promise<DatabaseResult> {
    try {
      const result = await this.getAllWords();
      if (!result.success || !result.data) return result;
      
      const words = result.data;
      const wordIndex = words.findIndex(w => w.id === wordId);
      
      if (wordIndex >= 0) {
        words[wordIndex] = {
          ...words[wordIndex],
          testCount: words[wordIndex].testCount + 1,
          lastTested: new Date(),
          tag,
          updatedAt: new Date()
        };
        
        await AsyncStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(words));
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 获取需要检验的单词（学习次数多但检验次数少）
  static async getWordsForReview(wordBookId?: string, limit: number = 10): Promise<DatabaseResult<Word[]>> {
    try {
      const result = wordBookId 
        ? await this.getWordsByBookId(wordBookId)
        : await this.getAllWords();
      
      if (!result.success || !result.data) return result;
      
      const words = result.data
        .filter(word => word.studyCount > word.testCount && word.studyCount >= 3)
        .sort((a, b) => (b.studyCount - b.testCount) - (a.studyCount - a.testCount))
        .slice(0, limit);
      
      return { success: true, data: words };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 清空所有数据（开发用）
  static async clearAll(): Promise<DatabaseResult> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.WORDS,
        STORAGE_KEYS.WORDBOOKS,
        STORAGE_KEYS.STATS,
        STORAGE_KEYS.SETTINGS
      ]);
      return { success: true };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
}
