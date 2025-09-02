import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, FlatList, Alert, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StripedBackground from '../components/StripedBackground';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../constants/theme';
import { WordBook } from '../types/word';
import { WordBookService } from '../services/wordBookService';
import { DatabaseService } from '../services/database';

const { width } = Dimensions.get('window');

export default function WordListScreen() {
  const navigation = useNavigation();
  const [wordBooks, setWordBooks] = useState<WordBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newBookName, setNewBookName] = useState('');
  const [newBookDesc, setNewBookDesc] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<WordBook | null>(null);

  // 加载单词库列表
  const loadWordBooks = async () => {
    setLoading(true);
    const result = await WordBookService.getAllWordBooksWithStats();
    if (result.success && result.data) {
      setWordBooks(result.data);
    }
    setLoading(false);
  };

  // 创建新单词库
  const createWordBook = async () => {
    if (!newBookName.trim()) {
      Alert.alert('错误', '请输入单词库名称');
      return;
    }
    
    const result = await WordBookService.createWordBook(newBookName.trim(), newBookDesc.trim());
    if (result.success) {
      setShowAddModal(false);
      setNewBookName('');
      setNewBookDesc('');
      loadWordBooks();
    } else {
      Alert.alert('错误', result.error || '创建失败');
    }
  };

  // 删除单词库
  const deleteWordBook = (book: WordBook) => {
    console.log('deleteWordBook 函数被调用:', book.name, book.isPreset);
    
    if (book.isPreset) {
      console.log('尝试删除预设单词库');
      Alert.alert('提示', '预设单词库无法删除');
      return;
    }
    
    console.log('设置要删除的单词库并显示模态框');
    setBookToDelete(book);
    setShowDeleteModal(true);
  };

  // 执行删除操作
  const confirmDelete = async () => {
    if (!bookToDelete) return;
    
    console.log('用户确认删除，开始执行删除操作');
    try {
      const result = await DatabaseService.deleteWordBook(bookToDelete.id);
      console.log('删除结果:', result);
      
      if (result.success) {
        console.log('删除成功，刷新列表');
        setShowDeleteModal(false);
        setBookToDelete(null);
        await loadWordBooks();
        Alert.alert('成功', `已删除单词库"${bookToDelete.name}"`);
      } else {
        console.log('删除失败:', result.error);
        Alert.alert('删除失败', result.error || '未知错误');
      }
    } catch (error) {
      console.log('删除操作异常:', error);
      Alert.alert('删除失败', '操作异常：' + String(error));
    }
  };

  useEffect(() => {
    // 初始化数据库并加载数据
    const initializeAndLoad = async () => {
      await DatabaseService.initialize();
      loadWordBooks();
    };
    initializeAndLoad();
  }, []);

  const renderWordBook = ({ item }: { item: WordBook }) => (
    <View style={styles.bookCard}>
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
      
      <View style={styles.bookActions}>
        <TouchableOpacity 
          style={styles.actionBtn} 
          onPress={() => (navigation as any).navigate('WordDetail', {
            wordBookId: item.id,
            wordBookName: item.name
          })}
        >
          <Ionicons name="eye-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.actionText}>查看</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionBtn} 
          onPress={() => (navigation as any).navigate('ImportWords', {
            wordBookId: item.id,
            wordBookName: item.name
          })}
        >
          <Ionicons name="folder-open-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.actionText}>导入</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.actionBtn} 
          onPress={() => (navigation as any).navigate('AddWord', {
            wordBookId: item.id,
            wordBookName: item.name
          })}
        >
          <Ionicons name="add-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.actionText}>添加</Text>
        </TouchableOpacity>
        
        {!item.isPreset && (
          <TouchableOpacity 
            style={[styles.actionBtn, styles.deleteBtn]} 
            onPress={() => {
              console.log('删除按钮被点击:', item.name, item.id);
              deleteWordBook(item);
            }}
            activeOpacity={0.7}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.textSecondary} />
            <Text style={styles.actionText}>删除</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StripedBackground />
      
      <SafeAreaView style={styles.safeArea}>
        {/* 顶部标题栏 */}
        <View style={styles.header}>
          <Text style={styles.title}>词汇库</Text>
          <TouchableOpacity 
            style={styles.addBtn}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={20} color={COLORS.darkBlue} />
          </TouchableOpacity>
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
        />
      </SafeAreaView>

      {/* 添加单词库模态框 */}
      {showAddModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>新建单词库</Text>
            
            <TextInput
              style={styles.input}
              placeholder="单词库名称"
              placeholderTextColor={COLORS.textMuted}
              value={newBookName}
              onChangeText={setNewBookName}
              autoFocus
            />
            
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="描述（可选）"
              placeholderTextColor={COLORS.textMuted}
              value={newBookDesc}
              onChangeText={setNewBookDesc}
              multiline
              numberOfLines={3}
            />
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => {
                  setShowAddModal(false);
                  setNewBookName('');
                  setNewBookDesc('');
                }}
              >
                <Text style={styles.cancelText}>取消</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalBtn, styles.confirmBtn]}
                onPress={createWordBook}
              >
                <Text style={styles.confirmText}>创建</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* 删除确认模态框 */}
      {showDeleteModal && bookToDelete && (
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModalContainer}>
            <Text style={styles.deleteModalTitle}>确认删除</Text>
            
            <Text style={styles.deleteModalText}>
              确定要删除单词库"{bookToDelete.name}"吗？
            </Text>
            
            <Text style={styles.deleteModalWarning}>
              将永久删除其中的 {bookToDelete.totalWords} 个单词，此操作无法撤销！
            </Text>
            
            <View style={styles.deleteModalActions}>
              <TouchableOpacity 
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => {
                  console.log('用户取消删除');
                  setShowDeleteModal(false);
                  setBookToDelete(null);
                }}
              >
                <Text style={styles.cancelText}>取消</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalBtn, styles.deleteConfirmBtn]}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteConfirmText}>删除</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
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
  bookActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
    minWidth: 75,
    minHeight: 36,
    justifyContent: 'center',
  },
  deleteBtn: {
    backgroundColor: 'rgba(255,0,0,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,0,0,0.3)',
  },
  actionText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    margin: 20,
    width: width * 0.85,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.textPrimary,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginRight: 8,
  },
  confirmBtn: {
    backgroundColor: COLORS.accent,
    marginLeft: 8,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  confirmText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkBlue,
  },
  deleteModalContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    margin: 20,
    width: width * 0.85,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  deleteModalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  deleteModalText: {
    fontSize: 16,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 24,
  },
  deleteModalWarning: {
    fontSize: 14,
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
    fontWeight: '600',
  },
  deleteModalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  deleteConfirmBtn: {
    backgroundColor: '#FF6B6B',
    marginLeft: 8,
  },
  deleteConfirmText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});