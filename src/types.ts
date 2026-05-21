/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type StanceType = "standing" | "squat" | "plank" | "gait" | "sport";

export interface BiomechanicsResult {
  alignmentScore: number;
  balanceFactor: number;
  jointAngles: {
    spineAngle: string;
    neckTilt: string;
    hipAngle: string;
    kneeFlexion: string;
    spinalScoliosisIndex: string; // New: Scoliosis curvature lateral dev
    lateralPelvicTilt: string;    // New: Pelvic asymmetry indicator
    shoulderImbalance: string;    // New: Acromioclavicular discrepancy
    ankleCompensation: string;    // New: Pronation/eversion of feet
  };
  clinicalFindings: {
    scoliosisIndication: "Severe" | "Moderate" | "Mild" | "None (Normal)";
    scoliosisAngle: number;
    lateralPelvicTiltIndication: "Severe" | "Moderate" | "Mild" | "None (Balanced)";
    lateralPelvicTiltMm: number;
    shoulderDiscrepancyMm: number;
    genuValgumVarumDegrees: number; // Positive for valgus (knock knees), negative for varum
    ankleFootPronationRating: "Normal" | "Mild Eversion" | "Moderate Eversion" | "Severe Collapse";
  };
  gaitAnalysis?: {
    strideLengthCm: number;
    leftStrideLengthCm: number;
    rightStrideLengthCm: number;
    strideSymmetryPercent: number;
    footStrikeType: "Heel Strike" | "Midfoot Strike" | "Forefoot Strike" | "Over-pronation Strike";
    cadenceStepsMin: number;
    gaitCycleDurationSec: number;
    patternDescription: string;
    instabilityIndex: number; // 0 (perfect stable) to 100 (high wobble)
  };
  issues: string[];
  voiceCorrection: string;
  recommendations: string[];
  printableReportMd: string;
  notice?: string;
}

export interface AssessmentHistoryItem {
  id: string;
  timestamp: string;
  stance: StanceType;
  imagePreview: string;
  result: BiomechanicsResult;
}

export interface VoiceCommandItem {
  phrase: string;
  action: string;
  description: string;
}
