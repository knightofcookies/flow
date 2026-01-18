import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

interface ToastProps {
  message: string;
  isVisible: boolean;
  duration?: number;
  type?: 'success' | 'error' | 'info' | 'warning';
  onDismiss?: () => void;
}

const Toast: React.FC<ToastProps> = ({
  message,
  isVisible,
  duration = 3000,
  type = 'info',
  onDismiss
}) => {
  const [fadeAnim] = useState(new Animated.Value(0));
  const [show, setShow] = useState(false);

  const backgroundColor = {
    success: '#10b981',
    error: '#ef4444',
    info: '#3b82f6',
    warning: '#f59e0b',
  }[type];

  useEffect(() => {
    if (isVisible) {
      setShow(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          setShow(false);
          if (onDismiss) onDismiss();
        });
      }, duration);

      return () => clearTimeout(timer);
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setShow(false);
        if (onDismiss) onDismiss();
      });
    }
  }, [isVisible, duration, fadeAnim, onDismiss]);

  if (!show) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          backgroundColor
        }
      ]}
    >
      <Text style={styles.message}>{message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 80,
    left: 20,
    right: 20,
    padding: 16,
    borderRadius: 8,
    zIndex: 999,
  },
  message: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default Toast;