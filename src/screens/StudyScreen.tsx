import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, BackHandler, PanResponder, PanResponderGestureState } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import StripedBackground from '../components/StripedBackground';
import { useTabBarVisibility } from '@/navigation/TabBarVisibilityContext';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// 模拟单词数据（仅用于展示：单词 / 中文 / 常见形式）
const SAMPLE_WORDS = [
  {
    id: 1,
    word: 'serendipity',
    meaning: '意外发现珍奇事物的能力',
    forms: '复数 serendipities',
  },
  {
    id: 2,
    word: 'ephemeral',
    meaning: '短暂的，转瞬即逝的',
    forms: '比较级 more ephemeral；最高级 most ephemeral',
  },
  {
    id: 3,
    word: 'resilience',
    meaning: '恢复力，适应力',
    forms: '复数 resiliences',
  },
];

export default function StudyScreen() {
  const insets = useSafeAreaInsets();
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const currentWord = SAMPLE_WORDS[currentWordIndex];
  const { setHidden } = useTabBarVisibility();
  const navigation = useNavigation();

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

  const goNextWord = () => {
    console.log('goNextWord called, current:', currentWordIndex);
    if (currentWordIndex < SAMPLE_WORDS.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1);
    }
  };

  const goPrevWord = () => {
    console.log('goPrevWord called, current:', currentWordIndex);
    if (currentWordIndex > 0) {
      setCurrentWordIndex(currentWordIndex - 1);
    }
  };

  const goNext = () => {
    if (currentWordIndex < SAMPLE_WORDS.length - 1) {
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
        </View>
        
        {/* 手势驱动的单词卡片 */}
        <Animated.View 
          style={[styles.centerWrap, cardStyle]}
          {...panResponder.panHandlers}
        >
          <View style={styles.card}>
            <Text style={styles.wordText}>{currentWord.word}</Text>
            <Text style={styles.meaningText}>{currentWord.meaning}</Text>
            <Text style={styles.formsText}>{currentWord.forms}</Text>
            
            {/* 页面指示器 */}
            <Text style={styles.pageIndicator}>
              {currentWordIndex + 1} / {SAMPLE_WORDS.length}
            </Text>
          </View>
        </Animated.View>
        
        {/* 底部导航按钮 */}
        <View style={styles.navigationContainer}>
          <TouchableOpacity 
            style={[styles.navBtn, currentWordIndex === 0 && styles.navBtnDisabled]} 
            onPress={goPrev}
            disabled={currentWordIndex === 0}
          >
            <Ionicons name="chevron-up" size={24} color={currentWordIndex === 0 ? COLORS.textMuted : COLORS.textPrimary} />
            <Text style={[styles.navText, currentWordIndex === 0 && styles.navTextDisabled]}>上一个</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.navBtn, currentWordIndex === SAMPLE_WORDS.length - 1 && styles.navBtnDisabled]} 
            onPress={goNext}
            disabled={currentWordIndex === SAMPLE_WORDS.length - 1}
          >
            <Ionicons name="chevron-down" size={24} color={currentWordIndex === SAMPLE_WORDS.length - 1 ? COLORS.textMuted : COLORS.textPrimary} />
            <Text style={[styles.navText, currentWordIndex === SAMPLE_WORDS.length - 1 && styles.navTextDisabled]}>下一个</Text>
          </TouchableOpacity>
        </View>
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
          <TouchableOpacity style={[styles.markBtn, styles.markPositive]} onPress={() => goNext()} activeOpacity={0.7}>
            <View style={styles.markContentRow}>
              <Ionicons name="happy" size={20} color={COLORS.darkBlue} />
              <Text style={[styles.markTextStrong, styles.markTextWithIcon]}>有感觉</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.markBtn, styles.markNegative]} onPress={() => goPrev()} activeOpacity={0.7}>
            <View style={styles.markContentRow}>
              <Ionicons name="sad-outline" size={20} color={COLORS.textSecondary} />
              <Text style={[styles.markTextWeak, styles.markTextWithIcon]}>还不足</Text>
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
    justifyContent: 'center',
    paddingHorizontal: 12,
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