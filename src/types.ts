export type Unit = 'ml' | 'oz';
export type Language = 'zh' | 'en';

export type Gender = 'male' | 'female' | 'pregnant' | 'breastfeeding' | 'unspecified';
export type ActivityLevel = 'low' | 'medium' | 'high';
export type WeatherType = 'hot' | 'warm' | 'mild' | 'cool';

export type VesselShape = 'tumbler' | 'mug' | 'coffee' | 'straw' | 'jar' | 'bottle' | 'can';

export interface DrinkType {
  id: string;
  nameZh: string;
  nameEn: string;
  hydrationFactor: number; // e.g., 1.0 for water, 0.95 for green tea, 0.8 for coffee
  color: string;
  waveLight: string;
  accent: string;
  defaultMl: number;
  vessel: VesselShape;
}

export interface DrinkLog {
  id: string;
  drinkId: string;
  volumeMl: number;
  effectiveMl: number;
  timestamp: number; // ms epoch
}

export type CrocVariantId =
  | 'classic'
  | 'surfboard'
  | 'sunglasses'
  | 'astronaut'
  | 'party'
  | 'zen';

export interface CrocVariant {
  id: CrocVariantId;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  bgTint: string;
  unlockedByDefault?: boolean;
}

export interface ChallengeItem {
  id: string;
  titleZh: string;
  titleEn: string;
  days: number;
  bgColor: string;
  animalType: 'monkey' | 'dino' | 'cheetah' | 'sloth' | 'platypus' | 'puffin' | 'bear' | 'ferret' | 'deer';
}

export interface HydrationTip {
  id: string;
  titleZh: string;
  titleEn: string;
  bodyZh: string;
  bodyEn: string;
  bgColor: string;
  accentColor: string;
  artType: 'bottle' | 'morning' | 'sport';
}

export type OnboardingStep =
  | 'welcome'
  | 'first-drink'
  | 'reminders'
  | 'goal'
  | 'benefits'
  | 'personalizing'
  | 'pro-offer'
  | 'done';

export interface UserProfile {
  gender: Gender | null;
  weightKg: number;
  weightUnit: 'kg' | 'lb';
  activity: ActivityLevel;
  weather: WeatherType;
  dailyGoalMl: number;
  customGoalMl: number | null;
  remindersEnabled: boolean;
}
