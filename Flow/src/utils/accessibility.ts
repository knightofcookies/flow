// Accessibility utilities for the Flow app

// Common accessibility roles
export const ACCESSIBILITY_ROLES = {
  BUTTON: 'button',
  LINK: 'link',
  HEADER: 'header',
  SUMMARY: 'summary',
  IMAGE: 'image',
  TEXT: 'text',
  CHECKBOX: 'checkbox',
  RADIO: 'radio',
  TAB: 'tab',
  LIST: 'list',
  LIST_ITEM: 'listitem',
};

// Common accessibility states
export const ACCESSIBILITY_STATES = {
  DISABLED: 'disabled',
  SELECTED: 'selected',
  BUSY: 'busy',
  EXPANDED: 'expanded',
  COLLAPSED: 'collapsed',
};

// Font scaling helper
export const getFontSizeByScale = (baseSize: number, scale: number = 1) => {
  // Limit font scaling to prevent layout issues
  const maxSize = baseSize * 1.5; // Max 150% of base size
  const minSize = baseSize * 0.8; // Min 80% of base size
  
  const scaledSize = baseSize * scale;
  return Math.min(Math.max(scaledSize, minSize), maxSize);
};

// High contrast mode helper
export const getHighContrastStyle = (isHighContrast: boolean, baseStyle: any, highContrastStyle: any) => {
  return isHighContrast ? { ...baseStyle, ...highContrastStyle } : baseStyle;
};

// Semantic heading levels
export const HEADING_LEVELS = {
  H1: 'h1',
  H2: 'h2',
  H3: 'h3',
  H4: 'h4',
  H5: 'h5',
  H6: 'h6',
};

// Helper to generate accessibility props
export const getAccessibilityProps = (label: string, role?: string, state?: string) => {
  const props: any = {
    accessible: true,
    accessibilityLabel: label,
  };

  if (role) {
    props.accessibilityRole = role;
  }

  if (state) {
    props.accessibilityState = { [state]: true };
  }

  return props;
};

// Color contrast checker (simplified)
export const hasSufficientContrast = (foregroundColor: string, backgroundColor: string): boolean => {
  // Simplified contrast check - in a real app, you'd use a more sophisticated algorithm
  // This is just a placeholder implementation
  return true;
};