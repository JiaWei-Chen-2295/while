import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, BackHandler, PanResponder, PanResponderGestureState } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import StripedBackground from '../components/StripedBackground';
import { useTabBarVisibility } from '@/navigation/TabBarVisibilityContext';
import { Word, WordTag } from '../types/word';
import { WordBookService } from '../services/wordBookService';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// 默认示例单词（数据库为空时使用）
const DEFAULT_WORDS: Word[] = [
  {
    id: 'default-1',
    english: 'serendipity',
    chinese: '意外发现珍奇事物的能力',
    forms: '复数 serendipities',
    phonetic: '/ˌserənˈdɪpəti/',
    tag: WordTag.UNKNOWN,
    studyCount: 0,
    testCount: 0,
    wordBookId: 'default',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'default-2',
    english: 'ephemeral',
    chinese: '短暂的，转瞬即逝的',
    forms: '比较级 more ephemeral；最高级 most ephemeral',
    phonetic: '/ɪˈfem(ə)rəl/',
    tag: WordTag.UNKNOWN,
    studyCount: 0,
    testCount: 0,
    wordBookId: 'default',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'default-3',
    english: 'resilience',
    chinese: '恢复力，适应力',
    forms: '复数 resiliences',
    phonetic: '/rɪˈzɪljəns/',
    tag: WordTag.UNKNOWN,
    studyCount: 0,
    testCount: 0,
    wordBookId: 'default',
    createdAt: new Date(),
    updatedAt: new Date()
  },
];

export default function StudyScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { setHidden } = useTabBarVisibility();
  
  // 从路由参数获取单词库信息
  const { wordBookId, wordBookName } = route.params as { 
    wordBookId: string; 
    wordBookName: string; 
  } || {};
  
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [words, setWords] = useState<Word[]>(DEFAULT_WORDS);
  const [loading, setLoading] = useState(true);
  const currentWord = words[currentWordIndex];

  // 手势驱动的滑动动画
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  // 标记栏动画
  const barTranslateY = useSharedValue(0);
  const barStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: barTranslateY.value }],
  }));

  // 卡片动画样式
  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  // 加载学习单词
  const loadStudyWords = async () => {
    if (!wordBookId) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    try {
      const wordsResult = await WordBookService.getStudyWords(wordBookId, 100);
      if (wordsResult.success && wordsResult.data && wordsResult.data.length > 0) {
        setWords(wordsResult.data);
      }
    } catch (error) {
      console.log('加载单词失败:', error);
    }
    setLoading(false);
  };

  const goNextWord = async () => {
    if (currentWordIndex < words.length - 1) {
      // 记录当前单词的学习
      if (currentWord) {
        await WordBookService.recordWordStudy(currentWord.id);
      }
      setCurrentWordIndex(currentWordIndex + 1);
    }
  };

  const goPrevWord = () => {
    if (currentWordIndex > 0) {
      setCurrentWordIndex(currentWordIndex - 1);
    }
  };

  // 标记单词为熟悉
  const markAsFamiliar = async () => {
    if (currentWord) {
      await WordBookService.updateWordTag(currentWord.id, WordTag.FAMILIAR);
      await WordBookService.recordWordStudy(currentWord.id, WordTag.FAMILIAR);
    }
    goNextWord();
  };

  // 标记单词为不熟悉
  const markAsUnfamiliar = async () => {
    if (currentWord) {
      await WordBookService.updateWordTag(currentWord.id, WordTag.UNFAMILIAR);
      await WordBookService.recordWordStudy(currentWord.id, WordTag.UNFAMILIAR);
    }
    goNextWord();
  };

  const goNext = () => {
    if (currentWordIndex < words.length - 1) {
      // 向上滑出动画
      translateY.value = withSpring(-height, { damping: 15, stiffness: 200 });
      opacity.value = withSpring(0, { damping: 15, stiffness: 200 });
      
      setTimeout(() => {
        goNextWord();
      }, 200);
    }
  };

  const goPrev = () => {
    if (currentWordIndex > 0) {
      // 向下滑出动画
      translateY.value = withSpring(height, { damping: 15, stiffness: 200 });
      opacity.value = withSpring(0, { damping: 15, stiffness: 200 });
      
      setTimeout(() => {
        goPrevWord();
      }, 200);
    }
  };

  const handleBack = () => {
    barTranslateY.value = withSpring(100, { damping: 18, stiffness: 180, mass: 0.8 });
    navigation.goBack();
  };

  // 使用原生 PanResponder 替代 gesture-handler
  const panResponder = useMemo(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gestureState: PanResponderGestureState) => {
        console.log('检测手势:', Math.abs(gestureState.dy));
        return Math.abs(gestureState.dy) > 5;
      },
      onPanResponderGrant: () => {
        console.log('手势开始');
      },
      onPanResponderMove: (_evt, gestureState: PanResponderGestureState) => {
        translateY.value = gestureState.dy;
      },
      onPanResponderRelease: (_evt, gestureState: PanResponderGestureState) => {
        const threshold = 15;
        const velocity = gestureState.vy;
        
        console.log('手势结束:', gestureState.dy, 'velocity:', velocity);
        
        if (gestureState.dy < -threshold || velocity < -0.3) {
          // 向上滑：下一个单词
          console.log('触发下一个单词');
          translateY.value = withSpring(0, { damping: 15, stiffness: 200 });
          goNextWord();
        } else if (gestureState.dy > threshold || velocity > 0.3) {
          // 向下滑：上一个单词
          console.log('触发上一个单词');
          translateY.value = withSpring(0, { damping: 15, stiffness: 200 });
          goPrevWord();
        } else {
          // 回弹
          console.log('回弹');
          translateY.value = withSpring(0, { damping: 15, stiffness: 200 });
        }
      },
    }),
  [currentWordIndex]);

  useEffect(() => {
    // 初始化：加载单词数据
    loadStudyWords();
    
    // 标记栏固定显示
    barTranslateY.value = 0;
    
    // 监听安卓硬件返回
    const onBack = () => {
      handleBack();
      return true;
    };
    BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => {
      BackHandler.removeEventListener('hardwareBackPress', onBack);
    };
  }, []);

  return (
    <View style={styles.container}>
      <StripedBackground />
      <SafeAreaView style={styles.safeArea}>
        {/* 顶部返回 */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          
          {wordBookName && (
            <View style={styles.headerInfo}>
              <Text style={styles.headerTitle}>{wordBookName}</Text>
              <Text style={styles.headerSubtitle}>随机学习模式</Text>
            </View>
          )}
        </View>
        
        {/* 手势驱动的单词卡片 */}
        <Animated.View 
          style={[styles.centerWrap, cardStyle]}
          {...panResponder.panHandlers}
        >
                      <View style={styles.card}>
              <Text style={styles.wordText}>{currentWord?.english || ''}</Text>
              <Text style={styles.meaningText}>{currentWord?.chinese || ''}</Text>
              <Text style={styles.formsText}>{currentWord?.forms || ''}</Text>
            </View>
        </Animated.View>
        

      </SafeAreaView>
      
      {/* 标记栏恢复显示 */}
      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.markBarContainer,
          { bottom: Math.max(25, insets.bottom + 25), zIndex: 2000, elevation: 2000 },
          barStyle,
        ]}
      >
        <View pointerEvents="auto" style={styles.markBar}>
          <TouchableOpacity style={[styles.markBtn, styles.markPositive]} onPress={markAsFamiliar} activeOpacity={0.7}>
            <View style={styles.markContentRow}>
              <Ionicons name="happy" size={20} color={COLORS.darkBlue} />
              <Text style={[styles.markTextStrong, styles.markTextWithIcon]}>熟悉</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.markBtn, styles.markNegative]} onPress={markAsUnfamiliar} activeOpacity={0.7}>
            <View style={styles.markContentRow}>
              <Ionicons name="sad-outline" size={20} color={COLORS.textSecondary} />
              <Text style={[styles.markTextWeak, styles.markTextWithIcon]}>不熟悉</Text>
            </View>
          </TouchableOpacity>
        </View>
      </Animated.View>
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
    paddingHorizontal: 0,
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    height: 44,
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  headerInfo: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  tempBackBtn: {
    position: 'absolute',
    top: 10,
    left: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    zIndex: 10,
  },
  page: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'transparent',
  },
  wordText: {
    fontSize: 48,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  meaningText: {
    fontSize: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 10,
  },
  formsText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  markBarContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 25,
    alignItems: 'center',
  },
  markBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    width: width * 0.45,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 2000,
  },
  markBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    minHeight: 44,
    borderRadius: 14,
  },
  markContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  markPositive: {
    backgroundColor: COLORS.accent,
    marginRight: 6,
  },
  markNegative: {
    backgroundColor: COLORS.surface,
    marginLeft: 6,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  markTextStrong: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.darkBlue,
  },
  markTextWeak: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  markTextWithIcon: {
    marginLeft: 6,
  },
  card: {
    width: width * 0.9,
    minHeight: height * 0.4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
    backgroundColor: 'transparent',
  },
  pageIndicator: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 20,
  },
  navigationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    paddingBottom: 100, // 为底部标记栏留空间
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
});