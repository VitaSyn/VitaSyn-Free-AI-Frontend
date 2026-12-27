import type { ScreenTimeOption, YesNoKey } from '../components/eye/eyeTestData';
import type { Language } from '../i18n/translations';

export interface HairAnalysisAnswers {
  dryness: 'dry' | 'normal' | 'oily';
  growthRate: 'fast' | 'medium' | 'slow';
  itching: boolean;
  dandruff: boolean;
  headLice: boolean;
  hairFallIntensity: 'none' | 'mild' | 'moderate' | 'severe';
  hairFallDuration: 'under1month' | '1to3months' | '3to6months' | 'over6months';
  washFrequency: '0to1' | '2to3' | '4to5' | '6to7';
  oilFrequency: 'never' | 'once' | '2to3' | '4plus';
  scalpType: 'dry' | 'normal' | 'oily' | 'unsure';
  recentTrigger: 'no' | 'yes';
  rinseTemperature: 'cold' | 'normal' | 'hot';
}

export interface HairAnalysisRequest extends Omit<HairAnalysisAnswers, 'recentTrigger'> {
  recentTrigger: boolean;
  imageDescription: string;
  hairStage: number;
  hairStageDescription: string;
  isHairDetected: true;
  verificationToken: string;
  language: Language;
}

export function createHairAnalysisRequest(
  answers: HairAnalysisAnswers,
  verification: { hairStage: number; description: string; verificationToken: string },
  imageDescription?: string,
  language: Language = 'en',
): HairAnalysisRequest {
  return {
    ...answers,
    recentTrigger: answers.recentTrigger === 'yes',
    imageDescription: imageDescription?.trim() ?? '',
    hairStage: verification.hairStage,
    hairStageDescription: verification.description.trim(),
    isHairDetected: true,
    verificationToken: verification.verificationToken,
    language,
  };
}

export type CompleteEyeAnswers = Record<YesNoKey, boolean>;

export interface EyeAnalysisRequest {
  colorStagesPassed: number;
  colorPoints: number;
  acuityScore: number;
  leftEyeScore: number;
  rightEyeScore: number;
  bothEyesScore: number;
  dryEyes: boolean;
  havePower: false;
  powerType: 'none';
  screenTime: ScreenTimeOption;
  usingPhoneAtNight: boolean;
  eyeIrritationDuringTest: boolean;
  wateryEyesDuringTest: boolean;
  headacheAfterScreenUse: boolean;
  blurryVisionAfterProlongedUse: boolean;
  symptomCount: number;
  language: Language;
}

export function createEyeAnalysisRequest(input: {
  colorStagesPassed: number;
  colorPoints: number;
  leftEyeScore: number;
  rightEyeScore: number;
  bothEyesScore: number;
  screenTime: ScreenTimeOption;
  answers: CompleteEyeAnswers;
  language?: Language;
}): EyeAnalysisRequest {
  const { answers } = input;
  const wateryEyesDuringTest = answers.wateryEyes;
  const eyeIrritationDuringTest = answers.eyeIrritation;

  return {
    colorStagesPassed: input.colorStagesPassed,
    colorPoints: input.colorPoints,
    acuityScore: input.leftEyeScore + input.rightEyeScore + input.bothEyesScore,
    leftEyeScore: input.leftEyeScore,
    rightEyeScore: input.rightEyeScore,
    bothEyesScore: input.bothEyesScore,
    dryEyes: eyeIrritationDuringTest || wateryEyesDuringTest,
    havePower: false,
    powerType: 'none',
    screenTime: input.screenTime,
    usingPhoneAtNight: answers.phoneAtNight,
    eyeIrritationDuringTest,
    wateryEyesDuringTest,
    headacheAfterScreenUse: answers.headache,
    blurryVisionAfterProlongedUse: answers.blurryVision,
    symptomCount: Object.values(answers).filter(Boolean).length,
    language: input.language ?? 'en',
  };
}
