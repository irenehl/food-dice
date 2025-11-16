<!-- 43bcb3e8-2a71-4cf0-9cea-6e5fe373c39d ea3b15e0-9332-43f9-9a23-17e70ea7cb51 -->
# NativeWind Integration & UI/UX Modernization

## Overview

Convert the app from StyleSheet to NativeWind (Tailwind CSS for React Native) and modernize the UI with improved spacing, typography, colors, shadows, and visual hierarchy.

## Implementation Steps

### 1. Setup NativeWind

- Install dependencies: `nativewind`, `tailwindcss`
- Create `tailwind.config.js` with custom theme (colors, spacing, typography)
- Update `babel.config.js` to include NativeWind plugin
- Update `metro.config.js` for CSS support
- Update `tsconfig.json` to include NativeWind types
- Add `global.css` file with Tailwind directives
- Update `App.tsx` to import global CSS

### 2. Modernize HomeScreen

- Replace StyleSheet with NativeWind classes
- Improve header typography (larger, better spacing)
- Add gradient or modern background
- Better container padding and spacing
- Improve scroll view styling

### 3. Modernize FoodInputFields Component

- Convert to NativeWind classes
- Improve input styling (better borders, focus states)
- Modern chip/tag design for food types
- Better button styling with hover/press states
- Improved spacing between elements

### 4. Modernize DistanceInput Component

- Convert to NativeWind classes
- Better input field design
- Improved label typography
- Better unit display styling

### 5. Modernize LocationInput Component

- Convert to NativeWind classes
- Modern toggle/segmented control design
- Better input field styling
- Improved loading states
- Better status indicators

### 6. Modernize SearchButton Component

- Convert to NativeWind classes
- Larger, more prominent button
- Better disabled state styling
- Improved loading indicator

### 7. Modernize ResultDisplay Component

- Convert to NativeWind classes
- Enhanced card design with better shadows
- Improved typography hierarchy
- Better map container styling
- Modern button designs
- Better spacing and padding

## Design Improvements

- Modern color palette (soft grays, vibrant accents)
- Consistent spacing scale (4px base)
- Improved typography (better font sizes, weights)
- Subtle shadows and elevation
- Rounded corners (8-12px radius)
- Better touch targets (min 44px height)
- Smooth visual hierarchy
- Improved contrast and readability

## Files to Modify

- `package.json` - Add NativeWind dependencies
- `babel.config.js` - Add NativeWind plugin
- `metro.config.js` - Add CSS support
- `tailwind.config.js` - Create new config file
- `tsconfig.json` - Add NativeWind types
- `global.css` - Create new CSS file
- `App.tsx` - Import global CSS
- `src/screens/HomeScreen.tsx` - Convert to NativeWind
- `src/components/FoodInputFields.tsx` - Convert to NativeWind
- `src/components/DistanceInput.tsx` - Convert to NativeWind
- `src/components/LocationInput.tsx` - Convert to NativeWind
- `src/components/SearchButton.tsx` - Convert to NativeWind
- `src/components/ResultDisplay.tsx` - Convert to NativeWind

### To-dos

- [ ] Install NativeWind dependencies and create configuration files (tailwind.config.js, global.css, update babel/metro/tsconfig)
- [ ] Convert HomeScreen to NativeWind with improved typography, spacing, and layout
- [ ] Convert FoodInputFields to NativeWind with modern chip design and improved inputs
- [ ] Convert DistanceInput to NativeWind with better styling
- [ ] Convert LocationInput to NativeWind with modern toggle design
- [ ] Convert SearchButton to NativeWind with prominent, modern design
- [ ] Convert ResultDisplay to NativeWind with enhanced card design and better visual hierarchy