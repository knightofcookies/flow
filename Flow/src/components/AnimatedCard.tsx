import React, { useRef, useEffect } from 'react';
import { View, Animated, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { scale, bounce } from '../utils/animations';

interface AnimatedCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  delay?: number;
  disabled?: boolean;
}

const AnimatedCard: React.FC<AnimatedCardProps> = ({ 
  children, 
  style, 
  onPress, 
  delay = 0,
  disabled = false
}) => {
  const scaleValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Animate the card after a delay
    const timer = setTimeout(() => {
      bounce(scaleValue);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay, scaleValue]);

  const handlePress = () => {
    if (onPress && !disabled) {
      // Add press animation
      scale(scaleValue, 0.95, 100);
      setTimeout(() => {
        scale(scaleValue, 1, 100);
        onPress();
      }, 100);
    }
  };

  const animatedStyle = {
    transform: [{ scale: scaleValue }],
  };

  const CardComponent = onPress ? TouchableOpacity : View;

  return (
    <CardComponent 
      style={[styles.card, style, animatedStyle]} 
      onPress={handlePress}
      activeOpacity={0.7}
      disabled={disabled}
    >
      {children}
    </CardComponent>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    margin: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});

export default AnimatedCard;