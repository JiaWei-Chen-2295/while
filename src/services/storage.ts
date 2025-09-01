import AsyncStorage from '@react-native-async-storage/async-storage';
import { Word, StudyProgress } from '@/types';

const KEYS = {
  WORDS: 'words',
  PROGRESS: 'progress',
  SETTINGS: 'settings',
  USER_DATA: 'userData',
};

export class StorageService {
  // 单词相关存储
  static async saveWords(words: Word[]): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.WORDS, JSON.stringify(words));
    } catch (error) {
      console.error('保存单词失败:', error);
      throw error;
    }
  }

  static async getWords(): Promise<Word[]> {
    try {
      const wordsJson = await AsyncStorage.getItem(KEYS.WORDS);
      return wordsJson ? JSON.parse(wordsJson) : [];
    } catch (error) {
      console.error('获取单词失败:', error);
      return [];
    }
  }

  // 学习进度存储
  static async saveProgress(progress: StudyProgress): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.PROGRESS, JSON.stringify(progress));
    } catch (error) {
      console.error('保存进度失败:', error);
      throw error;
    }
  }

  static async getProgress(): Promise<StudyProgress | null> {
    try {
      const progressJson = await AsyncStorage.getItem(KEYS.PROGRESS);
      return progressJson ? JSON.parse(progressJson) : null;
    } catch (error) {
      console.error('获取进度失败:', error);
      return null;
    }
  }

  // 设置存储
  static async saveSetting(key: string, value: any): Promise<void> {
    try {
      const settings = await this.getSettings();
      settings[key] = value;
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('保存设置失败:', error);
      throw error;
    }
  }

  static async getSettings(): Promise<Record<string, any>> {
    try {
      const settingsJson = await AsyncStorage.getItem(KEYS.SETTINGS);
      return settingsJson ? JSON.parse(settingsJson) : {};
    } catch (error) {
      console.error('获取设置失败:', error);
      return {};
    }
  }

  // 清除所有数据
  static async clearAll(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('清除数据失败:', error);
      throw error;
    }
  }
}