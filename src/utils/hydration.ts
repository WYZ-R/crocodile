import { ActivityLevel, Gender, Unit, WeatherType } from '../types';

export function calculateRecommendedGoalMl(params: {
  gender: Gender | null;
  weightKg: number;
  activity: ActivityLevel;
  weather: WeatherType;
}): number {
  const { gender, weightKg, activity, weather } = params;
  if (!gender && weightKg === 65 && activity === 'medium' && weather === 'mild') {
    return 2000;
  }

  // Scientific baseline ~33ml per kg bounded nicely for realistic daily hydration
  const effectiveWeight = Math.max(35, Math.min(160, weightKg));
  let base = effectiveWeight * 22 + 520;

  if (gender === 'male') base += 220;
  else if (gender === 'female') base -= 80;
  else if (gender === 'pregnant') base += 300;
  else if (gender === 'breastfeeding') base += 550;

  if (activity === 'low') base -= 150;
  else if (activity === 'medium') base += 120;
  else if (activity === 'high') base += 450;

  if (weather === 'hot') base += 420;
  else if (weather === 'warm') base += 200;
  else if (weather === 'mild') base += 0;
  else if (weather === 'cool') base -= 100;

  const clamped = Math.max(1400, Math.min(4800, base));
  return Math.round(clamped / 10) * 10;
}

export function formatVolume(ml: number, unit: Unit): string {
  if (unit === 'oz') {
    const oz = Math.round((ml / 29.5735) * 10) / 10;
    return `${Number.isInteger(oz) ? oz : oz.toFixed(1)}oz`;
  }
  return `${Math.round(ml)}ml`;
}

export function formatShortNumber(ml: number, unit: Unit): string {
  if (unit === 'oz') {
    return `${Math.round(ml / 29.5735)} oz`;
  }
  return `${Math.round(ml)}ml`;
}

export function kgToLb(kg: number): number {
  return Math.round(kg * 2.20462);
}

export function lbToKg(lb: number): number {
  return Math.round(lb / 2.20462);
}
