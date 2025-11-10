export enum Gender {
  Male = 'male',
  Female = 'female',
}

export enum ActivityLevel {
  Sedentary = 1.2,
  Light = 1.375,
  Moderate = 1.55,
  Active = 1.725,
  VeryActive = 1.9,
}

export enum Goal {
  Lose = 'lose',
  Maintain = 'maintain',
  Gain = 'gain',
}

export interface UserData {
  gender: Gender;
  age: number;
  height: number;
  weight: number;
  activityLevel: ActivityLevel;
  goal: Goal;
}

export interface CalculationResult {
  dailyCalories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export interface Meal {
    name: string;
    description: string;
}

export interface DailyMealPlan {
    day: string;
    meals: {
        breakfast: Meal;
        lunch: Meal;
        dinner: Meal;
        snacks: Meal[];
    };
    dailyTotals: {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
    };
}

export interface WeeklyMealPlan {
    weeklyPlan: DailyMealPlan[];
}

export interface FoodItem {
    name: string;
    calories: number;
    protein: number;
    fat: number;
    carbs: number;
}
