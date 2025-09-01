import React from 'react';
import { View, Text, StyleSheet, Dimensions, PanResponder, PanResponderGestureState } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StripedBackground from '../components/StripedBackground';
import { useNavigation } from '@react-navigation/native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, runOnJS } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export default function WordListScreen() {
  const navigation = useNavigation();

  // Tab 左右滑动跟手：右滑返回 Home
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
        if (gesture.dx > threshold) {
          panX.value = withSpring(width * 0.35, { damping: 18, stiffness: 180, mass: 0.8 }, () => {
            runOnJS(navigation.navigate)('Home' as never);
            panX.value = withSpring(0, { damping: 18, stiffness: 180, mass: 0.8 });
          });
        } else {
          panX.value = withSpring(0, { damping: 18, stiffness: 180, mass: 0.8 });
        }
      },
    }),
  []);

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      {/* 条纹背景 */}
      <StripedBackground />
      
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.content, slideStyle]}>
          <Text style={styles.title}>词汇库</Text>
          <Text style={styles.subtitle}>功能开发中...</Text>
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
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
  },
});