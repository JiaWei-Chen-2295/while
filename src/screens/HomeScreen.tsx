import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, PanResponder, PanResponderGestureState } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Video, ResizeMode } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';

import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  withSpring,
  runOnJS
} from 'react-native-reanimated';
import ReviewButton from '../components/ReviewButton';
import { useNavigation } from '@react-navigation/native';
import { useTabBarVisibility } from '@/navigation/TabBarVisibilityContext';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const navigation = useNavigation();
  const { setHidden } = useTabBarVisibility();
  const [videoError, setVideoError] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1); // 1为正播，-1为倒播
  const [videoRef, setVideoRef] = useState<any>(null);
  
  // 动画值
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.8);

  useEffect(() => {
    // 自动开始的微妙动画效果
    scale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.8, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  // 动画样式
  const animatedButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  // Tab 左右滑动跟手切换
  const panX = useSharedValue(0);
  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: panX.value }],
  }));

  const panResponder = React.useMemo(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gesture: PanResponderGestureState) => Math.abs(gesture.dx) > 10,
      onPanResponderMove: (_evt, gesture: PanResponderGestureState) => {
        panX.value = gesture.dx;
      },
      onPanResponderRelease: (_evt, gesture: PanResponderGestureState) => {
        const threshold = 80;
        if (gesture.dx < -threshold) {
          panX.value = withSpring(-width * 0.35, { damping: 18, stiffness: 180, mass: 0.8 }, () => {
            runOnJS(navigation.navigate)('WordList' as never);
            panX.value = withSpring(0, { damping: 18, stiffness: 180, mass: 0.8 });
          });
        } else {
          panX.value = withSpring(0, { damping: 18, stiffness: 180, mass: 0.8 });
        }
      },
    }),
  []);

  return (
    <View style={styles.container}>
      {/* 视频背景或渐变背景 */}
      {!videoError ? (
        <Video
          ref={(ref) => setVideoRef(ref)}
          source={require('../../assets/background.mp4')}
          style={styles.videoBackground}
          shouldPlay
          isLooping={false}
          isMuted
          resizeMode={ResizeMode.COVER}
          onError={() => setVideoError(true)}
          rate={playbackRate}
          volume={0}
          onPlaybackStatusUpdate={(status) => {
            if (status.isLoaded && status.durationMillis && status.positionMillis) {
              const progress = status.positionMillis / status.durationMillis;
              
              // 正播到达最后一帧时，开始倒播
              if (progress >= 0.99 && playbackRate === 1) {
                setPlaybackRate(-1);
              }
              
              // 倒播到达第一帧时，开始正播
              if (progress <= 0.01 && playbackRate === -1) {
                setPlaybackRate(1);
              }
            }
          }}
        />
      ) : (
        // 备用动态渐变背景
        <LinearGradient
          colors={['#2CAD69', '#008D81', '#2F4858']}
          style={styles.videoBackground}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      )}
      
      {/* 黑色滤镜层 */}
      <View style={styles.overlay} />
      
      <SafeAreaView style={styles.safeArea} {...panResponder.panHandlers}>
        <Animated.View style={[styles.content, slideStyle]}>
          {/* 复习按钮 */}
          <View style={styles.reviewButtonContainer}>
            <ReviewButton onPress={() => {
              navigation.navigate('SelectWordBook' as never);
            }} />
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  videoBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // 黑色滤镜，40%透明度
    width: '100%',
    height: '100%',
  },
  safeArea: {
    flex: 1,
    position: 'relative',
    zIndex: 10,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width * 0.08,
  },
  reviewButtonContainer: {
    alignItems: 'center',
    zIndex: 20,
    marginTop: -height * 0.05, // 向上移动，更接近黄金比例位置
  },
});