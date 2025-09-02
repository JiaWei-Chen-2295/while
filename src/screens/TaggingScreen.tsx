import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StripedBackground from '../components/StripedBackground';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { Word, WordTag } from '../types/word';
import { WordBookService } from '../services/wordBookService';

const { width } = Dimensions.get('window');

export default function TaggingScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { wordBookId, wordBookName, words: initialWords } = route.params as { 
    wordBookId: string; 
    wordBookName: string; 
    words: Word[];
  };
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [words, setWords] = useState<Word[]>(initialWords);
  const [taggedCount, setTaggedCount] = useState(0);
  const currentWord = words[currentIndex];

  // 快速标记单词
  const tagWord = async (tag: WordTag) => {
    if (!currentWord) return;

    // 更新数据库
    await WordBookService.updateWordTag(currentWord.id, tag);
    
    // 更新本地状态
    const updatedWords = [...words];
    updatedWords[currentIndex] = { ...currentWord, tag };
    setWords(updatedWords);
    
    setTaggedCount(taggedCount + 1);

    // 切换到下一个单词
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // 标记完成，进入学习模式
      (navigation as any).replace('Study', {
        wordBookId,
        wordBookName
      });
    }
  };

  // 跳过当前单词
  const skipWord = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // 完成，进入学习模式
      (navigation as any).replace('Study', {
        wordBookId,
        wordBookName
      });
    }
  };

  const progress = words.length > 0 ? ((currentIndex + 1) / words.length) * 100 : 0;

  return (
    <View style={styles.container}>
      <StripedBackground />
      <SafeAreaView style={styles.safeArea}>
        {/* 顶部信息 */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>快速标记</Text>
            <Text style={styles.headerSubtitle}>
              {currentIndex + 1} / {words.length} • {wordBookName}
            </Text>
          </View>
          
          <TouchableOpacity style={styles.skipBtn} onPress={skipWord}>
            <Text style={styles.skipText}>跳过</Text>
          </TouchableOpacity>
        </View>

        {/* 进度条 */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressText}>{Math.round(progress)}%</Text>
        </View>

        {/* 单词卡片 */}
        {currentWord && (
          <View style={styles.centerWrap}>
            <View style={styles.wordCard}>
              <Text style={styles.wordText}>{currentWord.english}</Text>
              {currentWord.phonetic && (
                <Text style={styles.phoneticText}>{currentWord.phonetic}</Text>
              )}
              <Text style={styles.meaningText}>{currentWord.chinese}</Text>
              {currentWord.forms && (
                <Text style={styles.formsText}>{currentWord.forms}</Text>
              )}
            </View>
          </View>
        )}

        {/* 标记按钮 */}
        <View style={styles.tagContainer}>
          <TouchableOpacity 
            style={[styles.tagBtn, styles.familiarBtn]}
            onPress={() => tagWord(WordTag.FAMILIAR)}
          >
            <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
            <Text style={styles.familiarText}>熟悉</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.tagBtn, styles.unfamiliarBtn]}
            onPress={() => tagWord(WordTag.UNFAMILIAR)}
          >
            <Ionicons name="help-circle" size={24} color="#FFFFFF" />
            <Text style={styles.unfamiliarText}>不熟悉</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.tagBtn, styles.unknownBtn]}
            onPress={() => tagWord(WordTag.UNKNOWN)}
          >
            <Ionicons name="close-circle" size={24} color="#FFFFFF" />
            <Text style={styles.unknownText}>不认识</Text>
          </TouchableOpacity>
        </View>

        {/* 底部提示 */}
        <View style={styles.hintContainer}>
          <Text style={styles.hintText}>
            为单词选择合适的标签，完成后开始学习
          </Text>
        </View>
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
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  headerInfo: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  skipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
  },
  skipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  progressContainer: {
    marginBottom: 30,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.accent,
    borderRadius: 2,
  },
  progressText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 6,
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordCard: {
    width: width * 0.85,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  wordText: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  phoneticText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginBottom: 16,
  },
  meaningText: {
    fontSize: 18,
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 8,
  },
  formsText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  tagContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 30,
    gap: 12,
  },
  tagBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  familiarBtn: {
    backgroundColor: COLORS.primary,
  },
  unfamiliarBtn: {
    backgroundColor: COLORS.accent,
  },
  unknownBtn: {
    backgroundColor: COLORS.textMuted,
  },
  familiarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 6,
  },
  unfamiliarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 6,
  },
  unknownText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 6,
  },
  hintContainer: {
    alignItems: 'center',
    paddingBottom: 30,
  },
  hintText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    opacity: 0.8,
  },
});