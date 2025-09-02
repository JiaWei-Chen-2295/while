import { Word, WordBook, WordTag, ImportWordData, StudyStats, DatabaseResult } from '../types/word';
import { DatabaseService } from './database';

// 单词库管理服务（MVVM 架构的 ViewModel 层）
export class WordBookService {
  // === 单词库管理 ===
  
  // 创建新单词库
  static async createWordBook(name: string, description?: string): Promise<DatabaseResult<WordBook>> {
    try {
      const newBook: WordBook = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        name,
        description,
        isPreset: false,
        totalWords: 0,
        studiedWords: 0,
        currentRound: 1,
        unknownWordsInRound: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const result = await DatabaseService.saveWordBook(newBook);
      if (result.success) {
        return { success: true, data: newBook };
      }
      return result;
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 获取所有单词库（带统计信息）
  static async getAllWordBooksWithStats(): Promise<DatabaseResult<WordBook[]>> {
    try {
      const booksResult = await DatabaseService.getAllWordBooks();
      if (!booksResult.success || !booksResult.data) return booksResult;
      
      const wordsResult = await DatabaseService.getAllWords();
      if (!wordsResult.success || !wordsResult.data) return booksResult;
      
      const words = wordsResult.data;
      const booksWithStats = booksResult.data.map(book => {
        const bookWords = words.filter(word => word.wordBookId === book.id);
        const studiedWords = bookWords.filter(word => word.studyCount > 0);
        
        return {
          ...book,
          totalWords: bookWords.length,
          studiedWords: studiedWords.length
        };
      });
      
      return { success: true, data: booksWithStats };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // === 单词管理 ===
  
  // 批量导入单词
  static async importWords(wordBookId: string, wordsData: ImportWordData[]): Promise<DatabaseResult<number>> {
    try {
      let successCount = 0;
      
      for (const wordData of wordsData) {
        const word: Word = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          english: wordData.english.trim(),
          chinese: wordData.chinese.trim(),
          forms: wordData.forms?.trim(),
          phonetic: wordData.phonetic?.trim(),
          tag: WordTag.UNKNOWN,
          studyCount: 0,
          testCount: 0,
          wordBookId,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        const result = await DatabaseService.saveWord(word);
        if (result.success) {
          successCount++;
        }
      }
      
      return { success: true, data: successCount };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 添加单个单词
  static async addWord(
    wordBookId: string,
    english: string,
    chinese: string,
    forms?: string,
    phonetic?: string
  ): Promise<DatabaseResult<Word>> {
    try {
      const word: Word = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        english: english.trim(),
        chinese: chinese.trim(),
        forms: forms?.trim(),
        phonetic: phonetic?.trim(),
        tag: WordTag.UNKNOWN,
        studyCount: 0,
        testCount: 0,
        wordBookId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const result = await DatabaseService.saveWord(word);
      if (result.success) {
        return { success: true, data: word };
      }
      return result;
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 更新单词标签
  static async updateWordTag(wordId: string, tag: WordTag): Promise<DatabaseResult> {
    try {
      const wordsResult = await DatabaseService.getAllWords();
      if (!wordsResult.success || !wordsResult.data) return wordsResult;
      
      const word = wordsResult.data.find(w => w.id === wordId);
      if (!word) {
        return { success: false, error: '单词不存在' };
      }
      
      const updatedWord = { ...word, tag, updatedAt: new Date() };
      return await DatabaseService.saveWord(updatedWord);
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // === 学习功能 ===
  
  // 记录单词学习
  static async recordWordStudy(wordId: string, tag?: WordTag): Promise<DatabaseResult> {
    try {
      const result = await DatabaseService.updateWordStudy(wordId, tag);
      
      // 如果标记为不认识，更新单词库的不会单词计数
      if (tag === WordTag.UNKNOWN || tag === WordTag.UNFAMILIAR) {
        await this.updateWordBookUnknownCount(wordId);
      }
      
      return result;
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 更新单词库的不会单词计数
  private static async updateWordBookUnknownCount(wordId: string): Promise<void> {
    try {
      const wordsResult = await DatabaseService.getAllWords();
      if (!wordsResult.success || !wordsResult.data) return;
      
      const word = wordsResult.data.find(w => w.id === wordId);
      if (!word) return;
      
      const booksResult = await DatabaseService.getAllWordBooks();
      if (!booksResult.success || !booksResult.data) return;
      
      const book = booksResult.data.find(b => b.id === word.wordBookId);
      if (!book) return;
      
      // 计算当前轮次不会的单词数
      const bookWords = wordsResult.data.filter(w => w.wordBookId === word.wordBookId);
      const unknownCount = bookWords.filter(w => 
        w.tag === WordTag.UNKNOWN || w.tag === WordTag.UNFAMILIAR
      ).length;
      
      // 更新单词库
      const updatedBook: WordBook = {
        ...book,
        unknownWordsInRound: unknownCount,
        updatedAt: new Date()
      };
      
      await DatabaseService.saveWordBook(updatedBook);
    } catch (error) {
      console.log('更新单词库统计失败:', error);
    }
  }

  // 记录单词检验
  static async recordWordTest(wordId: string, tag: WordTag): Promise<DatabaseResult> {
    try {
      return await DatabaseService.updateWordTest(wordId, tag);
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 获取学习用单词列表（基于权重的随机分布）
  static async getStudyWords(wordBookId: string, limit: number = 50): Promise<DatabaseResult<Word[]>> {
    try {
      const result = await DatabaseService.getWordsByBookId(wordBookId);
      if (!result.success || !result.data) return result;
      
      const words = result.data;
      
      // 过滤掉熟悉的单词（不出现）
      const availableWords = words.filter(word => word.tag !== WordTag.FAMILIAR);
      
      if (availableWords.length === 0) {
        return { success: true, data: [] };
      }
      
      // 生成权重随机列表
      const weightedWords = this.generateWeightedWordList(availableWords, limit);
      
      return { success: true, data: weightedWords };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 生成基于权重的随机单词列表
  private static generateWeightedWordList(words: Word[], targetCount: number): Word[] {
    const weightedList: Word[] = [];
    
    for (const word of words) {
      let weight = 1;
      
      // 根据标签设置权重
      switch (word.tag) {
        case WordTag.UNKNOWN:
          weight = 5; // 不认识的单词出现5次
          break;
        case WordTag.UNFAMILIAR:
          weight = 2; // 不熟悉的单词出现2次
          break;
        default:
          weight = 1; // 未标记的单词出现1次
          break;
      }
      
      // 根据学习次数调整权重（学习次数少的多出现）
      const studyFactor = Math.max(1, 6 - word.studyCount);
      weight = weight * studyFactor;
      
      // 添加到权重列表
      for (let i = 0; i < weight; i++) {
        weightedList.push(word);
      }
    }
    
    // 随机打乱
    const shuffled = this.shuffleArray([...weightedList]);
    
    // 去重并限制数量（保持随机顺序）
    const uniqueWords: Word[] = [];
    const addedIds = new Set<string>();
    
    for (const word of shuffled) {
      if (!addedIds.has(word.id) && uniqueWords.length < targetCount) {
        uniqueWords.push(word);
        addedIds.add(word.id);
      }
    }
    
    return uniqueWords;
  }

  // 随机打乱数组
  private static shuffleArray<T>(array: T[]): T[] {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  // 获取检验用单词列表
  static async getReviewWords(wordBookId?: string, limit: number = 20): Promise<DatabaseResult<Word[]>> {
    try {
      return await DatabaseService.getWordsForReview(wordBookId, limit);
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // === 统计功能 ===
  
  // 获取学习统计
  static async getStudyStats(wordBookId?: string): Promise<DatabaseResult<StudyStats>> {
    try {
      const wordsResult = wordBookId 
        ? await DatabaseService.getWordsByBookId(wordBookId)
        : await DatabaseService.getAllWords();
      
      if (!wordsResult.success || !wordsResult.data) {
        return { success: false, error: wordsResult.error || '获取单词失败' };
      }
      
      const words = wordsResult.data;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const todayWords = words.filter(word => 
        word.lastStudied && word.lastStudied >= today
      );
      
      const stats: StudyStats = {
        totalTime: 0, // 需要从其他地方获取
        todayTime: 0, // 需要从其他地方获取
        totalWords: words.filter(word => word.studyCount > 0).length,
        todayWords: todayWords.length,
        familiarWords: words.filter(word => word.tag === WordTag.FAMILIAR).length,
        unfamiliarWords: words.filter(word => word.tag === WordTag.UNFAMILIAR).length,
        unknownWords: words.filter(word => word.tag === WordTag.UNKNOWN).length,
        averageAccuracy: this.calculateAverageAccuracy(words)
      };
      
      return { success: true, data: stats };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  // 计算平均正确率
  private static calculateAverageAccuracy(words: Word[]): number {
    const testedWords = words.filter(word => word.testCount > 0);
    if (testedWords.length === 0) return 0;
    
    const totalCorrect = testedWords.filter(word => word.tag === WordTag.FAMILIAR).length;
    return Math.round((totalCorrect / testedWords.length) * 100);
  }

  // === 数据导入导出 ===
  
  // 从 JSON 导入单词
  static async importFromJSON(wordBookId: string, jsonData: string): Promise<DatabaseResult<number>> {
    try {
      const data = JSON.parse(jsonData);
      if (!Array.isArray(data)) {
        return { success: false, error: 'JSON 格式错误，应为数组格式' };
      }
      
      const wordsData: ImportWordData[] = data.map(item => ({
        english: item.english || item.word || '',
        chinese: item.chinese || item.meaning || '',
        forms: item.forms || item.form || '',
        phonetic: item.phonetic || item.pronunciation || ''
      }));
      
      return await this.importWords(wordBookId, wordsData);
    } catch (error) {
      return { success: false, error: '解析 JSON 失败：' + String(error) };
    }
  }

  // 从文本格式导入单词
  static async importFromText(wordBookId: string, textData: string): Promise<DatabaseResult<number>> {
    try {
      // 预处理：合并多行单词定义
      const processedText = this.preprocessMultilineWords(textData);
      const lines = processedText.split('\n').filter(line => line.trim());
      const wordsData: ImportWordData[] = [];
      
      for (const line of lines) {
        const parsed = this.parseTextLine(line);
        if (parsed) {
          wordsData.push(parsed);
        }
      }
      
      if (wordsData.length === 0) {
        return { success: false, error: '未找到有效的单词数据' };
      }
      
      return await this.importWords(wordBookId, wordsData);
    } catch (error) {
      return { success: false, error: '解析文本失败：' + String(error) };
    }
  }

  // 预处理多行单词定义
  private static preprocessMultilineWords(text: string): string {
    const lines = text.split('\n');
    const processedLines: string[] = [];
    let currentEntry = '';
    let skipMode = false; // 跳过模式（如【语块积累】等标题）
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // 跳过标题行（如【语块积累】）
      if (/^【.+】$/.test(line) || /^\[.+\]$/.test(line)) {
        skipMode = false; // 重置跳过模式，继续处理后续单词
        continue;
      }
      
      // 检查是否是新单词的开始（以数字.开头，或者字母开头的短语）
      const isNewWord = /^\d+\.\s*[\w\-\s]+/.test(line) || /^[a-zA-Z][\w\s\-]*\s+(n\.|v\.|adj\.|adv\.|phr\.|abbr\.)/.test(line);
      
      if (isNewWord) {
        // 如果有之前的条目，先保存
        if (currentEntry) {
          processedLines.push(currentEntry);
        }
        // 开始新条目
        currentEntry = line;
        skipMode = false;
      } else if (!skipMode && currentEntry) {
        // 续行：合并到当前条目（排除纯符号行和缩进注释）
        const cleanLine = line.replace(/^[●•]\s*/, ''); // 移除项目符号
        if (cleanLine && !cleanLine.startsWith('●') && !cleanLine.startsWith('•')) {
          currentEntry += ' ' + cleanLine;
        }
      }
    }
    
    // 保存最后一个条目
    if (currentEntry) {
      processedLines.push(currentEntry);
    }
    
    return processedLines.join('\n');
  }

  // 解析单行文本格式：1.agent n. 代理人，代理商；动因
  private static parseTextLine(line: string): ImportWordData | null {
    try {
      // 移除行首数字和点号
      let cleanLine = line.replace(/^\d+\.\s*/, '').trim();
      if (!cleanLine) return null;
      
      // 处理特殊格式（如缩写、短语等）
      if (cleanLine.includes('abbr.') || cleanLine.includes('phr.')) {
        return this.parseSpecialFormat(cleanLine);
      }
      
      // 查找第一个空格，分离单词/短语和后续内容
      const spaceIndex = this.findMainSeparator(cleanLine);
      if (spaceIndex === -1) return null;
      
      const english = cleanLine.substring(0, spaceIndex).trim();
      const rest = cleanLine.substring(spaceIndex + 1).trim();
      
      // 查找词性（支持更多格式：n./v. adj. adv. vi./vt. phr. abbr.）
      const posMatch = rest.match(/^([a-z]+\.(?:\/[a-z]+\.)*|phr\.|abbr\.)\s+(.+)$/i);
      let partOfSpeech = '';
      let chinese = '';
      
      if (posMatch) {
        partOfSpeech = posMatch[1];
        chinese = posMatch[2];
      } else {
        chinese = rest;
      }
      
      // 清理中文释义：移除多余空格、处理特殊符号
      chinese = this.cleanChineseText(chinese);
      
      return {
        english,
        chinese,
        forms: partOfSpeech || undefined,
        phonetic: undefined
      };
    } catch (error) {
      return null;
    }
  }

  // 处理特殊格式（短语、缩写等）
  private static parseSpecialFormat(line: string): ImportWordData | null {
    try {
      // 处理短语格式：be blessed with phr. 幸运的拥有
      const phraseMatch = line.match(/^(.+?)\s+(phr\.|abbr\.)\s+(.+)$/i);
      if (phraseMatch) {
        return {
          english: phraseMatch[1].trim(),
          chinese: this.cleanChineseText(phraseMatch[3]),
          forms: phraseMatch[2],
          phonetic: undefined
        };
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  // 查找主要分隔符位置
  private static findMainSeparator(line: string): number {
    // 对于短语，查找词性标识前的空格
    const posPattern = /\s+(n\.|v\.|adj\.|adv\.|vi\.|vt\.|phr\.|abbr\.)/i;
    const match = line.match(posPattern);
    if (match && match.index !== undefined) {
      return match.index;
    }
    
    // 回退到第一个空格
    return line.indexOf(' ');
  }

  // 清理中文文本
  private static cleanChineseText(text: string): string {
    return text
      .replace(/\s+/g, ' ') // 多个空格合并为一个
      .replace(/[●•]\s*/g, '') // 移除项目符号
      .replace(/^\s*复数形式?\s*/i, '复数 ') // 标准化复数格式
      .replace(/^\s*缩写\s*/i, '') // 移除"缩写"前缀
      .trim();
  }

  // 导出单词库为 JSON
  static async exportToJSON(wordBookId: string): Promise<DatabaseResult<string>> {
    try {
      const result = await DatabaseService.getWordsByBookId(wordBookId);
      if (!result.success || !result.data) {
        return { success: false, error: result.error || '获取单词失败' };
      }
      
      const exportData = result.data.map(word => ({
        english: word.english,
        chinese: word.chinese,
        forms: word.forms,
        phonetic: word.phonetic,
        tag: word.tag,
        studyCount: word.studyCount,
        testCount: word.testCount
      }));
      
      const jsonString = JSON.stringify(exportData, null, 2);
      return { success: true, data: jsonString };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
}
