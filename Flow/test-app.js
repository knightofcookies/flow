// Simple test script to verify app functionality
console.log("Testing Flow Expense Tracker App");

// Check if all required dependencies are installed
try {
  const fs = require('fs');
  const path = require('path');

  // Check if package.json exists
  const packageJsonPath = path.join(__dirname, 'package.json');
  if (fs.existsSync(packageJsonPath)) {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    console.log("✓ package.json exists");
    
    // Check for required dependencies
    const requiredDeps = [
      'expo',
      '@react-navigation/native',
      'expo-sqlite',
      'react-native-chart-kit'
    ];
    
    requiredDeps.forEach(dep => {
      if (packageJson.dependencies && packageJson.dependencies[dep]) {
        console.log(`✓ ${dep} is installed`);
      } else {
        console.log(`✗ ${dep} is missing`);
      }
    });
  } else {
    console.log("✗ package.json does not exist");
  }

  // Check if main files exist
  const mainFiles = [
    'App.tsx',
    'src/navigation/AppNavigator.tsx',
    'src/services/database.ts',
    'src/screens/HomeScreen.tsx',
    'src/screens/ChatScreen.tsx'
  ];

  mainFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      console.log(`✓ ${file} exists`);
    } else {
      console.log(`✗ ${file} does not exist`);
    }
  });

  // Check if screens have been updated with new styling
  const homeScreenPath = path.join(__dirname, 'src', 'screens', 'HomeScreen.tsx');
  if (fs.existsSync(homeScreenPath)) {
    const homeScreenContent = fs.readFileSync(homeScreenPath, 'utf8');
    if (homeScreenContent.includes('#f8f9fa') && homeScreenContent.includes('borderRadius: 12')) {
      console.log("✓ HomeScreen has been updated with new styling");
    } else {
      console.log("✗ HomeScreen styling may not be updated");
    }
  }

  console.log("\nApp structure verification complete!");
  console.log("To run the app, use: bun x expo start");

} catch (error) {
  console.error("Error during verification:", error.message);
}