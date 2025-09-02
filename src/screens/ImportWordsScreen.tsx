import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StripedBackground from '../components/StripedBackground';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { WordBookService } from '../services/wordBookService';

const { width } = Dimensions.get('window');

export default function ImportWordsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { wordBookId, wordBookName } = route.params as { wordBookId: string; wordBookName: string };
  
  const [inputData, setInputData] = useState('');
  const [importType, setImportType] = useState<'json' | 'text'>('text');
  const [loading, setLoading] = useState(false);

  // 示例JSON格式
  const exampleJson = `[
  {
    "english": "example",
    "chinese": "例子，示例",
    "forms": "复数 examples",
    "phonetic": "/ɪɡˈzɑːmpl/"
  },
  {
    "english": "beautiful",
    "chinese": "美丽的，漂亮的",
    "forms": "比较级 more beautiful；最高级 most beautiful"
  }
]`;

  // 示例文本格式
  const exampleText = `1.semester n. 学期
2.syllabus n. 教学大纲，课程大纲
  复数形式 syllabi
3.be blessed with phr. 幸运的拥有
4.immense adj. 极大的，巨大的
5.roll n. 名单
  ● take the roll 点名
6.et al. abbr. 以及其他人（et alia 缩写）
7.cohort n. 有共同特点的一群人

【语块积累】
8.engaged adj. 已订婚
9.concurrent adj. 同时发生的
10.rom-com n. romantic comedy的缩写，浪漫喜剧影片`;

  const handleImport = async () => {
    if (!inputData.trim()) {
      Alert.alert('错误', `请输入要导入的${importType === 'json' ? 'JSON' : '文本'}数据`);
      return;
    }

    setLoading(true);
    const result = importType === 'json' 
      ? await WordBookService.importFromJSON(wordBookId, inputData.trim())
      : await WordBookService.importFromText(wordBookId, inputData.trim());
    
    if (result.success) {
      Alert.alert(
        '导入成功', 
        `成功导入 ${result.data} 个单词`,
        [
          {
            text: '继续导入',
            onPress: () => setInputData('')
          },
          {
            text: '返回',
            onPress: () => navigation.goBack()
          }
        ]
      );
    } else {
      Alert.alert('导入失败', result.error || '请检查数据格式');
    }
    setLoading(false);
  };

  const loadExample = () => {
    setInputData(importType === 'json' ? exampleJson : exampleText);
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
          <Text style={styles.title}>导入单词</Text>
          <TouchableOpacity style={styles.exampleBtn} onPress={loadExample}>
            <Text style={styles.exampleText}>示例</Text>
          </TouchableOpacity>
        </View>

        {/* 导入类型切换 */}
        <View style={styles.typeSelector}>
          <TouchableOpacity 
            style={[styles.typeBtn, importType === 'text' && styles.typeBtnActive]}
            onPress={() => setImportType('text')}
          >
            <Text style={[styles.typeText, importType === 'text' && styles.typeTextActive]}>
              文本格式
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.typeBtn, importType === 'json' && styles.typeBtnActive]}
            onPress={() => setImportType('json')}
          >
            <Text style={[styles.typeText, importType === 'json' && styles.typeTextActive]}>
              JSON格式
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* 单词库信息 */}
          <View style={styles.bookInfo}>
            <Text style={styles.bookLabel}>导入到：</Text>
            <Text style={styles.bookName}>{wordBookName}</Text>
          </View>

          {/* 格式说明 */}
          <View style={styles.formatInfo}>
            <Text style={styles.formatTitle}>
              {importType === 'json' ? 'JSON 格式要求' : '文本格式要求'}
            </Text>
            {importType === 'json' ? (
              <>
                <Text style={styles.formatDesc}>
                  请输入JSON数组格式的单词数据，每个单词包含以下字段：
                </Text>
                <View style={styles.fieldList}>
                  <Text style={styles.fieldItem}>• english: 英文单词（必填）</Text>
                  <Text style={styles.fieldItem}>• chinese: 中文释义（必填）</Text>
                  <Text style={styles.fieldItem}>• forms: 常见形式（可选）</Text>
                  <Text style={styles.fieldItem}>• phonetic: 音标（可选）</Text>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.formatDesc}>
                  请输入文本格式的单词数据，每行一个单词，格式如下：
                </Text>
                <View style={styles.fieldList}>
                  <Text style={styles.fieldItem}>• 序号.单词 词性 中文释义</Text>
                  <Text style={styles.fieldItem}>• 支持短语：be blessed with phr. 释义</Text>
                  <Text style={styles.fieldItem}>• 支持缩写：et al. abbr. 释义</Text>
                  <Text style={styles.fieldItem}>• 支持多行：续行内容自动合并</Text>
                  <Text style={styles.fieldItem}>• 支持标题：【语块积累】等会被跳过</Text>
                  <Text style={styles.fieldItem}>• 支持注释：● 开头的注释行会被处理</Text>
                </View>
              </>
            )}
          </View>

          {/* 数据输入框 */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {importType === 'json' ? 'JSON 数据' : '文本数据'}
            </Text>
            <TextInput
              style={styles.jsonInput}
              placeholder={
                importType === 'json' 
                  ? "粘贴或输入JSON格式的单词数据..."
                  : "粘贴或输入文本格式的单词数据..."
              }
              placeholderTextColor={COLORS.textMuted}
              value={inputData}
              onChangeText={setInputData}
              multiline
              textAlignVertical="top"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* 导入按钮 */}
          <TouchableOpacity 
            style={[styles.importBtn, loading && styles.importBtnDisabled]}
            onPress={handleImport}
            disabled={loading}
          >
            <Text style={styles.importText}>
              {loading ? '导入中...' : '开始导入'}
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
  exampleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.accent,
    borderRadius: 8,
  },
  exampleText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.darkBlue,
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 4,
    marginHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  typeBtnActive: {
    backgroundColor: COLORS.accent,
  },
  typeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  typeTextActive: {
    color: COLORS.darkBlue,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  bookInfo: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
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
  formatInfo: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  formatTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  formatDesc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  fieldList: {
    paddingLeft: 8,
  },
  fieldItem: {
    fontSize: 13,
    color: COLORS.textMuted,
    lineHeight: 18,
    marginBottom: 4,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  jsonInput: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 14,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    height: 200,
    fontFamily: 'monospace',
  },
  importBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 40,
  },
  importBtnDisabled: {
    opacity: 0.5,
  },
  importText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
