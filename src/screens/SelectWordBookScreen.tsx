import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StripedBackground from '../components/StripedBackground';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { WordBook } from '../types/word';
import { WordBookService } from '../services/wordBookService';

const { width } = Dimensions.get('window');

export default function SelectWordBookScreen() {
  const navigation = useNavigation();
  const [wordBooks, setWordBooks] = useState<WordBook[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载单词库列表
  const loadWordBooks = async () => {
    setLoading(true);
    const result = await WordBookService.getAllWordBooksWithStats();
    if (result.success && result.data) {
      // 只显示有单词的单词库
      const booksWithWords = result.data.filter(book => book.totalWords > 0);
      setWordBooks(booksWithWords);
    }
    setLoading(false);
  };

  // 选择单词库开始学习
  const selectWordBook = async (wordBook: WordBook) => {
    // 检查是否有未标记的单词
    const wordsResult = await WordBookService.getStudyWords(wordBook.id, 1000);
    if (wordsResult.success && wordsResult.data) {
      const untaggedWords = wordsResult.data.filter(word => word.studyCount === 0);
      
      if (untaggedWords.length > 0) {
        // 有未标记单词，先进入标记页面
        (navigation as any).navigate('Tagging', {
          wordBookId: wordBook.id,
          wordBookName: wordBook.name,
          words: untaggedWords
        });
      } else {
        // 直接开始学习
        (navigation as any).navigate('Study', {
          wordBookId: wordBook.id,
          wordBookName: wordBook.name
        });
      }
    }
  };

  useEffect(() => {
    loadWordBooks();
  }, []);

  const renderWordBook = ({ item }: { item: WordBook }) => (
    <TouchableOpacity 
      style={styles.bookCard}
      onPress={() => selectWordBook(item)}
      activeOpacity={0.8}
    >
      <View style={styles.bookHeader}>
        <View style={styles.bookInfo}>
          <Text style={styles.bookName}>{item.name}</Text>
          {item.description && (
            <Text style={styles.bookDesc}>{item.description}</Text>
          )}
        </View>
        {item.isPreset && (
          <View style={styles.presetBadge}>
            <Text style={styles.presetText}>预设</Text>
          </View>
        )}
      </View>
      
      <View style={styles.bookStats}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{item.totalWords}</Text>
          <Text style={styles.statLabel}>总词汇</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{item.studiedWords}</Text>
          <Text style={styles.statLabel}>已学习</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {item.totalWords > 0 ? Math.round((item.studiedWords / item.totalWords) * 100) : 0}%
          </Text>
          <Text style={styles.statLabel}>进度</Text>
        </View>
      </View>

      <View style={styles.startHint}>
        <Ionicons name="play" size={16} color={COLORS.accent} />
        <Text style={styles.startText}>开始学习</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StripedBackground />
      
      <SafeAreaView style={styles.safeArea}>
        {/* 顶部标题栏 */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>选择单词库</Text>
          <View style={styles.placeholder} />
        </View>

        {/* 单词库列表 */}
        <FlatList
          data={wordBooks}
          keyExtractor={(item) => item.id}
          renderItem={renderWordBook}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshing={loading}
          onRefresh={loadWordBooks}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>暂无可学习的单词库</Text>
              <Text style={styles.emptyHint}>请先在词汇库中添加单词</Text>
            </View>
          }
        />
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
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  placeholder: {
    width: 36,
  },
  listContainer: {
    paddingBottom: 100,
  },
  bookCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  bookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  bookInfo: {
    flex: 1,
  },
  bookName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  bookDesc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  presetBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  presetText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bookStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  startHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  startText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.accent,
    marginLeft: 6,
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
