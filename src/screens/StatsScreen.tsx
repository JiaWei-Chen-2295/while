import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/theme';
import StripedBackground from '../components/StripedBackground';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function StatsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { studyTime, wordsStudied, correctCount } = route.params as {
    studyTime: number;
    wordsStudied: number;
    correctCount: number;
  };

  const formatStudyTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      <StripedBackground />
      <SafeAreaView style={styles.safeArea}>
        {/* 顶部返回 */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>学习统计</Text>
        </View>

        {/* 统计内容 */}
        <View style={styles.content}>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{formatStudyTime(studyTime)}</Text>
              <Text style={styles.statLabel}>学习时长</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{wordsStudied}</Text>
              <Text style={styles.statLabel}>已学单词</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{correctCount}</Text>
              <Text style={styles.statLabel}>认识单词</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {wordsStudied > 0 ? Math.round((correctCount / wordsStudied) * 100) : 0}%
              </Text>
              <Text style={styles.statLabel}>正确率</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.continueBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.continueBtnText}>继续学习</Text>
          </TouchableOpacity>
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
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 30,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginRight: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  statCard: {
    width: width * 0.4,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  continueBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  continueBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.darkBlue,
  },
});
