import { Animated, Easing } from 'react-native';

// Fade in animation
export const fadeIn = (animatedValue: Animated.Value, duration: number = 300) => {
  Animated.timing(animatedValue, {
    toValue: 1,
    duration,
    easing: Easing.ease,
    useNativeDriver: true,
  }).start();
};

// Fade out animation
export const fadeOut = (animatedValue: Animated.Value, duration: number = 300) => {
  Animated.timing(animatedValue, {
    toValue: 0,
    duration,
    easing: Easing.ease,
    useNativeDriver: true,
  }).start();
};

// Slide in from bottom animation
export const slideInFromBottom = (animatedValue: Animated.Value, duration: number = 300) => {
  animatedValue.setValue(100); // Start below the view
  Animated.spring(animatedValue, {
    toValue: 0,
    tension: 80,
    friction: 12,
    useNativeDriver: true,
  }).start();
};

// Slide out to bottom animation
export const slideOutToBottom = (animatedValue: Animated.Value, duration: number = 300) => {
  Animated.timing(animatedValue, {
    toValue: 100,
    duration,
    easing: Easing.out(Easing.ease),
    useNativeDriver: true,
  }).start();
};

// Scale animation
export const scale = (animatedValue: Animated.Value, scaleTo: number, duration: number = 200) => {
  Animated.spring(animatedValue, {
    toValue: scaleTo,
    tension: 60,
    friction: 8,
    useNativeDriver: true,
  }).start();
};

// Pulse animation
export const pulse = (animatedValue: Animated.Value) => {
  Animated.loop(
    Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 1.1,
        duration: 500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 1,
        duration: 500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ])
  ).start();
};

// Bounce animation
export const bounce = (animatedValue: Animated.Value) => {
  Animated.sequence([
    Animated.spring(animatedValue, {
      toValue: 1.1,
      friction: 3,
      useNativeDriver: true,
    }),
    Animated.spring(animatedValue, {
      toValue: 1,
      friction: 3,
      tension: 150,
      useNativeDriver: true,
    }),
  ]).start();
};

// Shimmer effect for loading states
export const shimmer = (animatedValue: Animated.Value) => {
  animatedValue.setValue(0);
  Animated.loop(
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 1500,
      easing: Easing.linear,
      useNativeDriver: true,
    })
  ).start();
};