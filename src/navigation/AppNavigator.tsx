import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';

import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  withTiming,
  interpolate,
  Easing
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '@/screens/HomeScreen';
import StudyScreen from '@/screens/StudyScreen';
import WordListScreen from '@/screens/WordListScreen';
import StatsScreen from '@/screens/StatsScreen';
import AddWordScreen from '@/screens/AddWordScreen';
import ImportWordsScreen from '@/screens/ImportWordsScreen';
import WordDetailScreen from '@/screens/WordDetailScreen';
import SelectWordBookScreen from '@/screens/SelectWordBookScreen';
import TaggingScreen from '@/screens/TaggingScreen';
import { COLORS } from '../constants/theme';
import { TabBarVisibilityContext, useTabBarVisibility } from './TabBarVisibilityContext';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// 获取图标组件
const getTabIcon = (routeName: string, isFocused: boolean) => {
  const iconProps = {
    size: 20,
    color: isFocused ? COLORS.darkBlue : COLORS.textSecondary,
  };

  switch (routeName) {
    case 'Home':
      return <Ionicons name={isFocused ? 'home' : 'home-outline'} {...iconProps} />;
    case 'WordList':
      return <Ionicons name={isFocused ? 'book' : 'book-outline'} {...iconProps} />;
    default:
      return <Ionicons name="home-outline" {...iconProps} />;
  }
};

// 获取标签文字
const getTabLabel = (routeName: string) => {
  switch (routeName) {
    case 'Home':
      return '主页';
    case 'WordList':
      return '词汇库';
    default:
      return '';
  }
};

// 自定义Tab栏组件
function CustomTabBar({ state, descriptors, navigation }: any) {
  const { width } = Dimensions.get('window');
  const { hidden } = useTabBarVisibility();

  // 整体进出场动画（向下隐藏、向上出现）
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateY.value = withSpring(hidden ? 140 : 0, {
      damping: 18,
      stiffness: 180,
      mass: 0.7,
    });
  }, [hidden]);

  const barAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));
  
  return (
    <View style={[styles.tabBarContainer, { pointerEvents: hidden ? 'none' : 'auto' }]}>
      <Animated.View style={[styles.tabBar, { width: width * 0.45, transform: [{ translateY: hidden ? 140 : 0 }] }]}>
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const icon = getTabIcon(route.name, isFocused);
          const label = getTabLabel(route.name);

          // 动画值
          const animatedValue = useSharedValue(isFocused ? 1 : 0);
          
          React.useEffect(() => {
            animatedValue.value = withSpring(isFocused ? 1 : 0, {
              damping: 15,
              stiffness: 150,
            });
          }, [isFocused]);

          // 动画样式
          const animatedBackgroundStyle = useAnimatedStyle(() => {
            const opacity = interpolate(animatedValue.value, [0, 1], [0, 1]);
            const scale = interpolate(animatedValue.value, [0, 1], [0.8, 1]);
            
            return {
              opacity,
              transform: [{ scale }],
            };
          });

          const animatedTextStyle = useAnimatedStyle(() => {
            const opacity = interpolate(animatedValue.value, [0, 1], [0, 1]);
            const translateY = interpolate(animatedValue.value, [0, 1], [5, 0]);
            
            return {
              opacity,
              transform: [{ translateY }],
            };
          });

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity 
              key={route.key} 
              style={styles.tabItem}
              onPress={onPress}
              activeOpacity={0.7}
            >
              {/* 激活状态背景 */}
              <Animated.View style={[styles.activeTabBackground, animatedBackgroundStyle]} />
              
              {/* 图标（尺寸与刷词页标记栏对齐） */}
              <View style={styles.tabIconContainer}>
                {icon}
              </View>
              
              {/* 文字标签 - 只在激活时显示 */}
              {isFocused && (
                <Animated.Text style={[styles.tabLabel, animatedTextStyle]}>
                  {label}
                </Animated.Text>
              )}
            </TouchableOpacity>
          );
        })}
      </Animated.View>
    </View>
  );
}

// Tab Navigator组件
function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ tabBarLabel: '主页' }}
      />
      <Tab.Screen 
        name="WordList" 
        component={WordListScreen}
        options={{ tabBarLabel: '词汇库' }}
      />
      {/* Study 不在 Tab 内 */}
    </Tab.Navigator>
  );
}

// 主导航器
export default function AppNavigator() {
  const [hidden, setHidden] = useState(false);
  return (
    <TabBarVisibilityContext.Provider value={{ hidden, setHidden }}>
      <NavigationContainer
        onStateChange={(state) => {
          try {
            const getLeafName = (navState: any): string | undefined => {
              if (!navState) return undefined;
              const idx = navState.index ?? 0;
              const r = navState.routes?.[idx];
              if (r?.state) return getLeafName(r.state);
              return r?.name;
            };
            const leaf = getLeafName(state);
            setHidden(leaf === 'Study');
          } catch {}
        }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={TabNavigator} />
          <Stack.Screen 
            name="Study" 
            component={StudyScreen}
            options={{
              gestureEnabled: false,
              presentation: 'card',
            }}
          />
          <Stack.Screen 
            name="Stats" 
            component={StatsScreen}
            options={{
              gestureEnabled: true,
              presentation: 'modal',
            }}
          />
          <Stack.Screen 
            name="AddWord" 
            component={AddWordScreen}
            options={{
              gestureEnabled: true,
              presentation: 'modal',
            }}
          />
          <Stack.Screen 
            name="ImportWords" 
            component={ImportWordsScreen}
            options={{
              gestureEnabled: true,
              presentation: 'modal',
            }}
          />
          <Stack.Screen 
            name="WordDetail" 
            component={WordDetailScreen}
            options={{
              gestureEnabled: true,
              presentation: 'card',
            }}
          />
          <Stack.Screen 
            name="SelectWordBook" 
            component={SelectWordBookScreen}
            options={{
              gestureEnabled: true,
              presentation: 'card',
            }}
          />
          <Stack.Screen 
            name="Tagging" 
            component={TaggingScreen}
            options={{
              gestureEnabled: false,
              presentation: 'card',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </TabBarVisibilityContext.Provider>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    bottom: 25,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    position: 'relative',
    minHeight: 44,
  },
  activeTabBackground: {
    position: 'absolute',
    top: 2,
    left: 2,
    right: 2,
    bottom: 2,
    borderRadius: 16,
    backgroundColor: COLORS.accent, // 使用黄色主题色
  },
  tabIconContainer: {
    zIndex: 2,
    marginBottom: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.darkBlue,
    zIndex: 2,
    marginTop: 2,
  },
});