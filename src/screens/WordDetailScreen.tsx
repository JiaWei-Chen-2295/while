import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StripedBackground from '../components/StripedBackground';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { Word, WordTag } from '../types/word';
import { DatabaseService } from '../services/database';
import { WordBookService } from '../services/wordBookService';

const { width } = Dimensions.get('window');

export default function WordDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { wordBookId, wordBookName } = route.params as { wordBookId: string; wordBookName: string };
  
  const [words, setWords] = useState<Word[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const currentWord = words[currentWordIndex];

  // 加载单词列表
  const loadWords = async () => {
    setLoading(true);
    const result = await DatabaseService.getWordsByBookId(wordBookId);
    if (result.success && result.data) {
      // 按创建时间倒序排列
      const sortedWords = result.data.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setWords(sortedWords);
    }
    setLoading(false);
  };

  // 上一个单词
  const goPrevWord = () => {
    if (currentWordIndex > 0) {
      setCurrentWordIndex(currentWordIndex - 1);
    }
  };

  // 下一个单词
  const goNextWord = () => {
    if (currentWordIndex < words.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1);
    }
  };

  // 删除当前单词
  const deleteCurrentWord = () => {
    if (!currentWord) return;
    
    Alert.alert(
      '确认删除',
      `确定要删除单词"${currentWord.english}"吗？`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            const result = await DatabaseService.deleteWord(currentWord.id);
            if (result.success) {
              // 删除后重新加载列表
              await loadWords();
              // 调整当前索引
              if (currentWordIndex >= words.length - 1 && currentWordIndex > 0) {
                setCurrentWordIndex(currentWordIndex - 1);
              }
            } else {
              Alert.alert('错误', result.error || '删除失败');
            }
          }
        }
      ]
    );
  };

  // 更新当前单词标签
  const updateCurrentWordTag = async (newTag: WordTag) => {
    if (!currentWord) return;
    
    const result = await WordBookService.updateWordTag(currentWord.id, newTag);
    if (result.success) {
      // 更新本地状态
      const updatedWords = [...words];
      updatedWords[currentWordIndex] = { ...currentWord, tag: newTag };
      setWords(updatedWords);
    } else {
      Alert.alert('错误', result.error || '更新失败');
    }
  };

  // 获取标签颜色
  const getTagColor = (tag: WordTag) => {
    switch (tag) {
      case WordTag.FAMILIAR: return COLORS.primary;
      case WordTag.UNFAMILIAR: return COLORS.accent;
      case WordTag.UNKNOWN: return COLORS.textMuted;
      default: return COLORS.textMuted;
    }
  };

  // 获取标签文字
  const getTagText = (tag: WordTag) => {
    switch (tag) {
      case WordTag.FAMILIAR: return '熟悉';
      case WordTag.UNFAMILIAR: return '不熟悉';
      case WordTag.UNKNOWN: return '不认识';
      default: return '未知';
    }
  };

  useEffect(() => {
    loadWords();
  }, []);



  return (
    <View style={styles.container}>
      <StripedBackground />
      <SafeAreaView style={styles.safeArea}>
        {/* 顶部标题栏 */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>{wordBookName}</Text>
            <Text style={styles.subtitle}>
              {words.length > 0 ? `${currentWordIndex + 1} / ${words.length}` : '0 个单词'}
            </Text>
          </View>
          <TouchableOpacity 
            style={styles.deleteBtn}
            onPress={deleteCurrentWord}
            disabled={!currentWord}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* 单词显示区域 */}
        {words.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无单词</Text>
            <Text style={styles.emptyHint}>点击"添加"或"导入"来添加单词</Text>
          </View>
        ) : currentWord ? (
          <View style={styles.centerWrap}>
            <View style={styles.wordCard}>
              {/* 单词头部 */}
              <View style={styles.wordHeader}>
                <View style={styles.wordInfo}>
                  <Text style={styles.wordEnglish}>{currentWord.english}</Text>
                  {currentWord.phonetic && (
                    <Text style={styles.wordPhonetic}>{currentWord.phonetic}</Text>
                  )}
                </View>
                <View style={[styles.tagBadge, { backgroundColor: getTagColor(currentWord.tag) }]}>
                  <Text style={styles.tagText}>{getTagText(currentWord.tag)}</Text>
                </View>
              </View>

              {/* 中文释义 */}
              <Text style={styles.wordChinese}>{currentWord.chinese}</Text>

              {/* 常见形式 */}
              {currentWord.forms && (
                <Text style={styles.wordForms}>{currentWord.forms}</Text>
              )}

              {/* 学习统计 */}
              <View style={styles.wordStats}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>学习次数</Text>
                  <Text style={styles.statValue}>{currentWord.studyCount}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>检验次数</Text>
                  <Text style={styles.statValue}>{currentWord.testCount}</Text>
                </View>
                {currentWord.lastStudied && (
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>最后学习</Text>
                    <Text style={styles.statValue}>
                      {new Date(currentWord.lastStudied).toLocaleDateString()}
                    </Text>
                  </View>
                )}
              </View>

              {/* 标签切换按钮 */}
              <View style={styles.tagActions}>
                <TouchableOpacity 
                  style={[styles.tagBtn, currentWord.tag === WordTag.FAMILIAR && styles.tagBtnActive]}
                  onPress={() => updateCurrentWordTag(WordTag.FAMILIAR)}
                >
                  <Text style={[styles.tagBtnText, currentWord.tag === WordTag.FAMILIAR && styles.tagBtnTextActive]}>
                    熟悉
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.tagBtn, currentWord.tag === WordTag.UNFAMILIAR && styles.tagBtnActive]}
                  onPress={() => updateCurrentWordTag(WordTag.UNFAMILIAR)}
                >
                  <Text style={[styles.tagBtnText, currentWord.tag === WordTag.UNFAMILIAR && styles.tagBtnTextActive]}>
                    不熟悉
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.tagBtn, currentWord.tag === WordTag.UNKNOWN && styles.tagBtnActive]}
                  onPress={() => updateCurrentWordTag(WordTag.UNKNOWN)}
                >
                  <Text style={[styles.tagBtnText, currentWord.tag === WordTag.UNKNOWN && styles.tagBtnTextActive]}>
                    不认识
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : null}

        {/* 底部导航 */}
        {words.length > 1 && (
          <View style={styles.navigationContainer}>
            <TouchableOpacity 
              style={[styles.navBtn, currentWordIndex === 0 && styles.navBtnDisabled]}
              onPress={goPrevWord}
              disabled={currentWordIndex === 0}
            >
              <Ionicons 
                name="chevron-up" 
                size={24} 
                color={currentWordIndex === 0 ? COLORS.textMuted : COLORS.textPrimary} 
              />
              <Text style={[styles.navText, currentWordIndex === 0 && styles.navTextDisabled]}>
                上一个
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.navBtn, currentWordIndex === words.length - 1 && styles.navBtnDisabled]}
              onPress={goNextWord}
              disabled={currentWordIndex === words.length - 1}
            >
              <Ionicons 
                name="chevron-down" 
                size={24} 
                color={currentWordIndex === words.length - 1 ? COLORS.textMuted : COLORS.textPrimary} 
              />
              <Text style={[styles.navText, currentWordIndex === words.length - 1 && styles.navTextDisabled]}>
                下一个
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    paddingHorizontal: 40,
  },
  navBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    minWidth: 80,
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  navText: {
    fontSize: 12,
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  navTextDisabled: {
    color: COLORS.textMuted,
  },
  wordCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    width: width * 0.9,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  wordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  wordInfo: {
    flex: 1,
  },
  wordEnglish: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  wordPhonetic: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  tagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  wordChinese: {
    fontSize: 16,
    color: COLORS.textPrimary,
    lineHeight: 24,
    marginBottom: 8,
  },
  wordForms: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  wordStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  wordActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagActions: {
    flexDirection: 'row',
    flex: 1,
  },
  tagBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginRight: 8,
  },
  tagBtnActive: {
    backgroundColor: COLORS.accent,
  },
  tagBtnText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  tagBtnTextActive: {
    color: COLORS.darkBlue,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,0,0,0.1)',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
