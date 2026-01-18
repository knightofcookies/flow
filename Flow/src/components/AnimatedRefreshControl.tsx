import React, { useRef } from 'react';
import { View, Animated, PanResponder, StyleSheet, RefreshControl, ScrollView } from 'react-native';

interface AnimatedRefreshControlProps {
  refreshing: boolean;
  onRefresh: () => void;
  children: React.ReactNode;
  colors?: string[];
  progressBackgroundColor?: string;
}

const AnimatedRefreshControl: React.FC<AnimatedRefreshControlProps> = ({
  refreshing,
  onRefresh,
  children,
  colors = ['#3b82f6'],
  progressBackgroundColor = '#f8fafc'
}) => {
  const translateY = useRef(new Animated.Value(0)).current;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Only respond to vertical movement at the top
        return gestureState.dy > 10 && !refreshing;
      },
      onPanResponderMove: (evt, gestureState) => {
        if (!refreshing) {
          // Limit the pull distance
          const pullDistance = Math.min(gestureState.dy * 0.5, 100);
          translateY.setValue(pullDistance);
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        if (gestureState.dy > 50 && !refreshing) {
          // Trigger refresh
          onRefresh();
        }
        
        // Animate back to original position
        Animated.spring(translateY, {
          toValue: 0,
          tension: 100,
          friction: 15,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  return (
    <ScrollView
      {...panResponder.panHandlers}
      style={{ transform: [{ translateY: translateY }] }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={colors}
          progressBackgroundColor={progressBackgroundColor}
        />
      }
    >
      {children}
    </ScrollView>
  );
};

export default AnimatedRefreshControl;