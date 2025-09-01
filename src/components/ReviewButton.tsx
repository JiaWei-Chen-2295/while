import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

interface ReviewButtonProps {
  onPress?: () => void;
}

export default function ReviewButton({ onPress }: ReviewButtonProps) {
  return (
    <View style={styles.container}>
      {/* 光晕效果 */}
      <View style={styles.glow} />
      
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        style={styles.button}
      >
        <View style={styles.textContainer}>
          <Text style={styles.buttonText}>开始刷单词</Text>
          <Text style={styles.subText}>Start Learning</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingVertical: 40,
  },
  glow: {
    position: 'absolute',
    width: width * 0.8,
    height: 90,
    backgroundColor: '#FFD10F',
    borderRadius: 45,
    opacity: 0.2,
    shadowColor: '#FFD10F',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 15,
  },
  button: {
    width: width * 0.7,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FFD10F',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
    zIndex: 10,
  },
  textContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});