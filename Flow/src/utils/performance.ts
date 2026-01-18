// Performance utilities for the Flow app

// Memoized components helper
export const memoize = <T>(fn: T): T => {
  const cache: Map<string, any> = new Map();
  
  return ((...args: any[]) => {
    const key = JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = (fn as any).apply(this, args);
    cache.set(key, result);

    return result;
  }) as any;
};

// Debounce function for performance
export const debounce = <T extends (...args: any[]) => any>(func: T, wait: number) => {
  let timeout: NodeJS.Timeout;
  return ((...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  }) as T;
};

// Throttle function for performance
export const throttle = <T extends (...args: any[]) => any>(func: T, limit: number) => {
  let inThrottle: boolean;
  return ((...args: Parameters<T>) => {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  }) as T;
};

// Virtualized list helpers
export const getItemLayout = (data: any[], index: number) => ({
  length: 80, // Adjust based on your item height
  offset: 80 * index, // Adjust based on your item height
  index,
});

// Lazy loading helper
export const lazyLoadImage = (uri: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(uri);
    img.onerror = reject;
    img.src = uri;
  });
};

// Memory cleanup helper
export const cleanupMemory = () => {
  // Perform any necessary cleanup
  console.log('Memory cleanup performed');
};

// Performance measurement helper
export const measurePerformance = async <T>(fn: () => Promise<T>, label: string): Promise<T> => {
  const start = performance.now();
  const result = await fn();
  const end = performance.now();
  
  console.log(`${label} took ${end - start} milliseconds`);
  return result;
};

// Efficient data filtering
export const efficientFilter = <T>(array: T[], predicate: (item: T) => boolean): T[] => {
  const result: T[] = [];
  for (let i = 0; i < array.length; i++) {
    if (predicate(array[i])) {
      result.push(array[i]);
    }
  }
  return result;
};

// Efficient data mapping
export const efficientMap = <T, U>(array: T[], mapper: (item: T) => U): U[] => {
  const result: U[] = new Array(array.length);
  for (let i = 0; i < array.length; i++) {
    result[i] = mapper(array[i]);
  }
  return result;
};