import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Svg, { Defs, Pattern, Rect, Line, RadialGradient, Stop } from 'react-native-svg';
import { COLORS } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function StripedBackground() {
  return (
    <View style={styles.container} pointerEvents="none">
      <Svg width={width} height={height} style={styles.svg}>
        <Defs>
          {/* 细网格 */}
          <Pattern id="grid" patternUnits="userSpaceOnUse" width="40" height="40">
            {/* 水平线 */}
            <Line x1="0" y1="20" x2="40" y2="20" stroke={COLORS.textSecondary} strokeOpacity="0.08" strokeWidth="1" />
            {/* 垂直线 */}
            <Line x1="20" y1="0" x2="20" y2="40" stroke={COLORS.textSecondary} strokeOpacity="0.08" strokeWidth="1" />
          </Pattern>

          {/* 中央径向高亮，让单词附近更亮 */}
          <RadialGradient id="glow" cx="50%" cy="45%" r="40%">
            <Stop offset="0%" stopColor={COLORS.textPrimary} stopOpacity="0.16" />
            <Stop offset="60%" stopColor={COLORS.textPrimary} stopOpacity="0.06" />
            <Stop offset="100%" stopColor={COLORS.textPrimary} stopOpacity="0" />
          </RadialGradient>
        </Defs>

        {/* 背景色 */}
        <Rect width="100%" height="100%" fill={COLORS.background} />
        {/* 网格 */}
        <Rect width="100%" height="100%" fill="url(#grid)" />
        {/* 高亮层 */}
        <Rect width="100%" height="100%" fill="url(#glow)" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.background,
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});