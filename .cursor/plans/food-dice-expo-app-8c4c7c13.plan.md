<!-- 8c4c7c13-52a0-4644-ac04-a43f0e197358 a16f4a7e-59b5-4b68-9840-7b00197523ce -->
# Food Dice Expo App Implementation Plan

## Overview

Build an Expo React Native app that searches for restaurants matching user-specified food types within a given radius and randomly selects one to display with full details and map integration.

## Key Components

### 1. Project Setup

- Initialize Expo project with TypeScript
- Install dependencies:
  - `expo-location` - for GPS location access
  - `expo-linking` - to open Google Maps app
  - `expo-localization` - for detecting system language
  - `i18next` and `react-i18next` - for internationalization
  - `@react-native-google-signin/google-signin` or direct API calls to Google Places API
  - `react-native-maps` or `expo-maps` - for map display
  - `axios` or `fetch` - for API calls

### 2. Google Maps API Setup

- Create `.env` file for API key storage
- Add instructions in README for obtaining Google Maps API key:
  - Enable Places API, Geocoding API, and Maps SDK
  - Create API key with restrictions
  - Configure billing (required for Places API)

### 3. Core Features

#### Location Management (`src/services/location.ts`)

- Request location permissions
- Get current device location
- Allow manual location input (address search)
- Convert address to coordinates using Geocoding API

#### Places Search (`src/services/places.ts`)

- Build search query combining food types
- Use Google Places API Text Search or Nearby Search
- Filter results by radius
- Random selection algorithm

#### UI Components

- **FoodInputFields** (`src/components/FoodInputFields.tsx`): Multiple input fields for food types with add/remove functionality
- **DistanceInput** (`src/components/DistanceInput.tsx`): Input field for radius in km
- **LocationInput** (`src/components/LocationInput.tsx`): Optional location override with current location as default
- **ResultDisplay** (`src/components/ResultDisplay.tsx`): Show selected restaurant details, map view, and "Open in Maps" button
- **SearchButton** (`src/components/SearchButton.tsx`): Trigger search action

#### Main Screen (`src/screens/HomeScreen.tsx`)

- Combine all components
- Manage state (food types, distance, location, results)
- Handle search flow and error states

### 4. File Structure

```
food-dice/
├── App.tsx
├── app.json
├── package.json
├── .env.example
├── README.md
├── src/
│   ├── screens/
│   │   └── HomeScreen.tsx
│   ├── components/
│   │   ├── FoodInputFields.tsx
│   │   ├── DistanceInput.tsx
│   │   ├── LocationInput.tsx
│   │   ├── ResultDisplay.tsx
│   │   └── SearchButton.tsx
│   ├── services/
│   │   ├── location.ts
│   │   └── places.ts
│   └── types/
│       └── index.ts
```

### 5. Implementation Details

- Use Google Places API Text Search with query like "pizza OR pollo OR hamburguesas"
- Calculate radius in meters (convert from km input)
- Store API key in environment variables
- Handle API rate limits and errors gracefully
- Show loading states during search
- Display "No results found" when appropriate

### 6. Styling

- Use Expo's StyleSheet or styled-components
- Modern, clean UI with proper spacing
- Responsive design for different screen sizes