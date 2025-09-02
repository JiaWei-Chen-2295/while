import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StripedBackground from '../components/StripedBackground';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { WordBookService } from '../services/wordBookService';

const { width } = Dimensions.get('window');

export default function AddWordScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { wordBookId, wordBookName } = route.params as { wordBookId: string; wordBookName: string };
  
  const [english, setEnglish] = useState('');
  const [chinese, setChinese] = useState('');
  const [forms, setForms] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!english.trim() || !chinese.trim()) {
      Alert.alert('错误', '英文和中文释义不能为空');
      return;
    }

    setLoading(true);
    const result = await WordBookService.addWord(
      wordBookId,
      english.trim(),
      chinese.trim(),
      forms.trim() || undefined,
      phonetic.trim() || undefined
    );

    if (result.success) {
      Alert.alert('成功', '单词添加成功', [
        {
          text: '继续添加',
          onPress: () => {
            setEnglish('');
            setChinese('');
            setForms('');
            setPhonetic('');
          }
        },
        {
          text: '返回',
          onPress: () => navigation.goBack()
        }
      ]);
    } else {
      Alert.alert('错误', result.error || '添加失败');
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <StripedBackground />
      <SafeAreaView style={styles.safeArea}>
        {/* 顶部标题栏 */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>添加单词</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* 单词库信息 */}
          <View style={styles.bookInfo}>
            <Text style={styles.bookLabel}>添加到：</Text>
            <Text style={styles.bookName}>{wordBookName}</Text>
          </View>

          {/* 输入表单 */}
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>英文单词 *</Text>
              <TextInput
                style={styles.input}
                placeholder="输入英文单词"
                placeholderTextColor={COLORS.textMuted}
                value={english}
                onChangeText={setEnglish}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>中文释义 *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="输入中文释义"
                placeholderTextColor={COLORS.textMuted}
                value={chinese}
                onChangeText={setChinese}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>常见形式</Text>
              <TextInput
                style={styles.input}
                placeholder="如：复数、过去式等"
                placeholderTextColor={COLORS.textMuted}
                value={forms}
                onChangeText={setForms}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>音标</Text>
              <TextInput
                style={styles.input}
                placeholder="如：/ˈwɜːrd/"
                placeholderTextColor={COLORS.textMuted}
                value={phonetic}
                onChangeText={setPhonetic}
              />
            </View>
          </View>

          {/* 保存按钮 */}
          <TouchableOpacity 
            style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveText}>
              {loading ? '保存中...' : '保存单词'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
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
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  placeholder: {
    width: 36,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  bookInfo: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  bookLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  bookName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  form: {
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  saveBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 40,
  },
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.darkBlue,
  },
});
