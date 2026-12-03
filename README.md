# CalorieTrackingApp

A mobile calorie and weight tracker built with Expo, React Native, and TypeScript.

## Features

- View a daily meal log and calorie intake for a selected date.
- Add, edit, and delete meals, including meal time, optional name and description, and calories.
- Set a default daily maintenance calorie value and override it for individual days.
- Record daily weight in kilograms.
- Review weekly calorie and weight charts, with swipe navigation between weeks.

## Requirements

- Node.js and npm
- An Android or iOS device/emulator for native app development, or a browser for web

## Getting started

Install dependencies:

```sh
npm install
```

Start the Expo development server:

```sh
npx expo start
```

You can also start a specific target with the npm scripts:

```sh
npm run android
npm run ios
npm run web
```

Run the linter:

```sh
npm run lint
```

## Data storage

Meal logs, daily weights, and settings are stored locally on the device using AsyncStorage. The app does not currently provide account-based or cloud synchronization.

## Project structure

```text
app/
  (tabs)/
    index.tsx       Daily log and calorie summary
    charts.tsx      Weekly calorie and weight charts
  addMeal.tsx       Add a meal
  mealDetails.tsx   Edit or delete a meal
  settings.tsx      Set default maintenance calories
  lib/storage.ts    Local persistence
  types.ts          Shared data types
```
