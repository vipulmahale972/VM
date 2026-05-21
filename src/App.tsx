/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Smartphone,
  Video,
  Camera,
  Upload,
  Sparkles,
  Trophy,
  History,
  Activity,
  Award,
  BookOpen,
  Volume2,
  VolumeX,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Download,
  AlertTriangle,
  Play,
  Pause,
  CheckCircle2,
  Sliders,
  ChevronRight,
  Info,
  Layers,
  Printer,
  Hand,
  GitCompare,
  CheckSquare,
  Square,
  ArrowUpRight,
  ArrowDownRight,
  Book,
  FolderOpen,
  Search,
  LogOut
} from "lucide-react";
import { PhoneFrame } from "./components/PhoneFrame";
import { VoiceAssistant } from "./components/VoiceAssistant";
import { motion } from "motion/react";
import { initAuth, googleSignIn, logout, getAccessToken, setAccessToken } from "./firebase";
import { PRE_CURATED_BIOMECHANICS_BOOKS, fetchDriveFolderFiles, formatFileSize, DriveBook } from "./utils/drive";
import { StanceType, BiomechanicsResult, AssessmentHistoryItem } from "./types";

// Dynamic preset configurations with default joint points depending on selected stance
const DEFAULT_POINTS: Record<StanceType, Array<{ id: string; label: string; x: number; y: number }>> = {
  standing: [
    { id: "head", label: "Head/Ear", x: 50, y: 15 },
    { id: "neck", label: "Neck/C7", x: 50, y: 22 },
    { id: "shoulder", label: "Shoulder joint", x: 48, y: 28 },
    { id: "spine", label: "Mid-back (Spine)", x: 49, y: 45 },
    { id: "hip", label: "Hip/Pelvis", x: 50, y: 62 },
    { id: "knee", label: "Knee joint", x: 50, y: 78 },
    { id: "ankle", label: "Ankle joint", x: 50, y: 92 }
  ],
  squat: [
    { id: "head", label: "Head/Ear", x: 42, y: 25 },
    { id: "neck", label: "Neck/C7", x: 38, y: 32 },
    { id: "shoulder", label: "Shoulder joint", x: 36, y: 38 },
    { id: "spine", label: "Mid-back (Spine)", x: 42, y: 52 },
    { id: "hip", label: "Hip/Pelvis", x: 52, y: 66 },
    { id: "knee", label: "Knee joint", x: 34, y: 72 },
    { id: "ankle", label: "Ankle joint", x: 44, y: 88 }
  ],
  plank: [
    { id: "head", label: "Head/Ear", x: 18, y: 44 },
    { id: "neck", label: "Neck/C7", x: 25, y: 46 },
    { id: "shoulder", label: "Shoulder joint", x: 26, y: 54 },
    { id: "spine", label: "Mid-back (Spine)", x: 45, y: 50 },
    { id: "hip", label: "Hip/Pelvis", x: 62, y: 58 },
    { id: "knee", label: "Knee joint", x: 78, y: 57 },
    { id: "ankle", label: "Ankle joint", x: 91, y: 56 }
  ],
  gait: [
    { id: "head", label: "Head/Ear", x: 48, y: 15 },
    { id: "neck", label: "Neck/C7", x: 48, y: 22 },
    { id: "shoulder", label: "Shoulder joint", x: 47, y: 29 },
    { id: "spine", label: "Mid-back (Spine)", x: 46, y: 46 },
    { id: "hip", label: "Hip/Pelvis", x: 46, y: 62 },
    { id: "knee", label: "Leading Knee", x: 55, y: 76 },
    { id: "ankle", label: "Trailing Ankle", x: 33, y: 91 },
    { id: "heel", label: "Leading Foot Strike (Heel)", x: 62, y: 92 },
    { id: "toe", label: "Trailing Push-Off (Toe)", x: 26, y: 93 }
  ],
  sport: [
    { id: "head", label: "Head/Cranium", x: 52, y: 14 },
    { id: "neck", label: "Neck/C7 Junction", x: 52, y: 22 },
    { id: "shoulder_l", label: "Lead Shoulder", x: 42, y: 26 },
    { id: "shoulder_r", label: "Rear Shoulder", x: 60, y: 28 },
    { id: "elbow", label: "Lead Elbow joint", x: 32, y: 36 },
    { id: "wrist", label: "Lead Hand/Wrist", x: 22, y: 44 },
    { id: "spine", label: "Thoracolumbar Spine", x: 51, y: 45 },
    { id: "hip", label: "Pelvic center (Hip)", x: 50, y: 62 },
    { id: "knee_l", label: "Lead Knee", x: 42, y: 78 },
    { id: "knee_r", label: "Rear Knee", x: 58, y: 78 },
    { id: "ankle", label: "Ankle joint", x: 50, y: 92 }
  ]
};

// Beautiful high-quality royalty-free base64 backgrounds / visuals or preconstructed diagrams representing the exercise templates
const PRESET_BG_DIAGRAMS: Record<StanceType, string> = {
  standing: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='500' viewBox='0 0 400 500'><rect width='100%25' height='100%25' fill='%230f172a'/><g opacity='0.25' stroke='%2338bdf8' stroke-width='1'><line x1='50%25' y1='0' x2='50%25' y2='100%25' stroke-dasharray='5,5'/><line x1='0' y1='50%25' x2='100%25' y2='50%25' stroke-dasharray='5,5'/></g><path d='M200,90 C190,140 185,190 200,280' stroke='%23475569' stroke-width='12' stroke-linecap='round' fill='none'/><circle cx='200' cy='65' r='18' fill='%2364748b'/><line x1='200' y1='100' x2='175' y2='140' stroke='%2364748b' stroke-width='8' stroke-linecap='round'/><line x1='200' y1='100' x2='225' y2='140' stroke='%2364748b' stroke-width='8' stroke-linecap='round'/><line x1='200' y1='280' x2='185' y2='440' stroke='%23475569' stroke-width='10' stroke-linecap='round'/><line x1='200' y1='280' x2='215' y2='440' stroke='%23475569' stroke-width='10' stroke-linecap='round'/></svg>",
  squat: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='500' viewBox='0 0 400 500'><rect width='100%25' height='100%25' fill='%230f172a'/><path d='M170,120 L130,240 L210,310 L140,330 L180,440' stroke='%23475569' stroke-width='12' stroke-linecap='round' fill='none'/><circle cx='190' cy='85' r='18' fill='%2364748b'/></svg>",
  plank: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='500' height='400' viewBox='0 0 500 400'><rect width='100%25' height='100%25' fill='%230f172a'/><path d='M80,240 L160,242 L260,210 C340,215 410,212 470,210' stroke='%23475569' stroke-width='12' stroke-linecap='round' fill='none'/><circle cx='50' cy='220' r='16' fill='%2364748b'/></svg>",
  gait: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='500' viewBox='0 0 400 500'><rect width='100%25' height='100%25' fill='%230f172a'/><g opacity='0.15' stroke='%2338bdf8' stroke-width='1'><line x1='50%25' y1='0' x2='50%25' y2='100%25' stroke-dasharray='5,5'/><line x1='0' y1='50%25' x2='100%25' y2='50%25' stroke-dasharray='5,5'/></g><path d='M192,110 L184,230 L220,380 L248,460' stroke='%23475569' stroke-width='10' stroke-linecap='round' opacity='0.7' fill='none'/><path d='M184,230 L110,360 L132,455' stroke='%2364748b' stroke-width='8' stroke-linecap='round' opacity='0.7' fill='none'/><circle cx='192' cy='75' r='18' fill='%2364748b'/><path d='M132,455 L248,460' stroke='%236366f1' stroke-width='2' stroke-dasharray='4,4'/></svg>",
  sport: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='500' viewBox='0 0 400 500'><rect width='100%25' height='100%25' fill='%230f172a'/><g opacity='0.25' stroke='%2338bdf8' stroke-width='1'><circle cx='200' cy='250' r='180' fill='none' stroke-dasharray='4,4'/><line x1='50%25' y1='0' x2='50%25' y2='100%25' stroke-dasharray='3,3'/><line x1='0' y1='50%25' x2='100%25' y2='50%25' stroke-dasharray='3,3'/></g><path d='M160,180 L220,160 L280,185 L320,165' stroke='%2364748b' stroke-width='7' stroke-linecap='round' fill='none'/><path d='M200,95 L220,160 L180,260 L140,380 L100,430' stroke='%23475569' stroke-width='11' stroke-linecap='round' fill='none'/><path d='M180,260 L230,320 L212,440' stroke='%23475569' stroke-width='10' stroke-linecap='round' fill='none'/><circle cx='200' cy='65' r='18' fill='%2364748b'/><circle cx='200' cy='250' r='5' fill='%236366f1'/></svg>"
};

export const WORLD_SPORTS_DATABASE: Record<string, string[]> = {
  "Athletics & Track/Field": ["Sprinting Block Start", "High Jump Takeoff", "Long Jump Flight Phase", "Javelin Throw Release", "Discus Rotation", "Hurdle Clearance"],
  "Basketball": ["Jump Shot", "Layup Elevation", "Free Throw Release", "Slam Dunk Elevation", "Defensive Low Stance", "Chest Pass Release"],
  "Soccer / Football": ["Penalty Kick Impact", "Corner Cross Kip", "Power Header Flight", "Goalkeeper Lateral Dive", "Instep Pass Pivot"],
  "Tennis & Rackets": ["Flat Serve Impact", "Kick Serve Coil", "Forehand Groundstroke Drive", "Backhand Slice", "Overhead Smash", "Squash Lunge Return", "Badminton Smash"],
  "Golf": ["Driver Tee Swing Downswing", "Iron Shot Impact", "Putting Stroke Follow-Through"],
  "Combat Sports & Martial Arts": ["Boxing Lead Jab", "Boxing Rear Cross Kickback", "Muay Thai Roundhouse", "Karate Yoko Geri (Side Kick)", "Taekwondo Spinning Hook Kick", "Judo Hip Throw Setup", "Fencing Lunge Attack"],
  "Weightlifting & Gym": ["Olympic Snatch Pull", "Olympic Clean & Jerk Dip", "Barbell Back Squat Bottom", "Overhead Press Stance", "Deadlift Pull Start"],
  "Gymnastics": ["Handstand Balance Center", "Back Handspring Coil", "Rings Iron Cross Hold", "Vault Board Takeoff", "Balance Beam Pivot"],
  "Volleyball": ["Spike Elevation", "Overhead Jump Serve", "Underhand Dig Pass", "Block Ascent Positioning"],
  "Swimming & Rowing": ["Starter Block Dive", "Front Crawl Pull", "Breaststroke Kick", "Rowing Drive Phase (Oar Catch)"],
  "Cricket": ["Fast Bowling Release", "Spin Bowling Swivel", "Cover Drive Strike", "Batting Defensive Guard"],
  "Baseball & Softball": ["Pitching Windup Release", "Batting Swing Follow-Through", "Infield Grounder Scoop"],
  "Rink & Snow Sports": ["Figure Skating Axel Jump Spin", "Ski Slalom Dynamic Edging", "Ice Hockey Slapshot Weight-Shift", "Snowboard Indy Hop"],
  "Other / Custom Sport": ["Analyse Custom Movement"]
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "history" | "reports" | "library">("dashboard");
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [driveAccessToken, setDriveAccessToken] = useState<string | null>(null);
  const [googleDriveFolderId, setGoogleDriveFolderId] = useState<string>("1m8oLmS9sp14RBGBD-3skXWKtVIAqH3Ja");
  const [driveBooks, setDriveBooks] = useState<DriveBook[]>(PRE_CURATED_BIOMECHANICS_BOOKS);
  const [isFetchingDrive, setIsFetchingDrive] = useState<boolean>(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [librarySearchQuery, setLibrarySearchQuery] = useState<string>("");
  const [libraryFilter, setLibraryFilter] = useState<string>("All");

  const [currentStance, setCurrentStance] = useState<StanceType>("standing");
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  // Side-by-side comparison states
  const [isComparisonMode, setIsComparisonMode] = useState<boolean>(false);
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);
  
  // Sports Movement Selection hooks
  const [selectedSportCategory, setSelectedSportCategory] = useState<string>("Basketball");
  const [selectedSportMovement, setSelectedSportMovement] = useState<string>("Jump Shot");
  const [customSportName, setCustomSportName] = useState<string>("");
  const [customSportNotes, setCustomSportNotes] = useState<string>("");
  const [uploadedVideo, setUploadedVideo] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<"preset" | "camera" | "upload_img" | "upload_video">("preset");
  
  // Playback state for uploaded or preset loops
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);
  const [speechMuted, setSpeechMuted] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Gesture recognition system states
  const [gestureControlsEnabled, setGestureControlsEnabled] = useState<boolean>(true);
  const [lastDetectedGesture, setLastDetectedGesture] = useState<string | null>(null);
  const [gestureLogs, setGestureLogs] = useState<Array<{ id: string; text: string; timestamp: string }>>([
    { id: "g-0", text: "Optical Gesture recognition engine initialized.", timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }
  ]);

  // Active posture keypoints for interactive skeleton calibration (doctor posture mapping)
  const [jointPoints, setJointPoints] = useState<Array<{ id: string; label: string; x: number; y: number }>>(
    DEFAULT_POINTS.standing
  );
  const [selectedPointId, setSelectedPointId] = useState<string | null>(null);

  // Calculated dynamic measurements directly based on node positioning!
  const [calculatedAngles, setCalculatedAngles] = useState({
    spineAngle: 178,
    neckTilt: 12,
    hipAngle: 176,
    kneeFlexion: 179
  });

  // Current analysis diagnostic report
  const [analysisResult, setAnalysisResult] = useState<BiomechanicsResult>({
    alignmentScore: 84,
    balanceFactor: 92,
    jointAngles: {
      spineAngle: "178° (stacked structural)",
      neckTilt: "12° tilt",
      hipAngle: "176° vertical",
      kneeFlexion: "179° fully extended",
      spinalScoliosisIndex: "4.8° lateral spinal curve (mild scoliosis contour)",
      lateralPelvicTilt: "1.4° left hip drop (6mm lateral tilt deviation)",
      shoulderImbalance: "1.8cm elevated right shoulder apex",
      ankleCompensation: "5.1° medial ankle eversion (mild pronation collapse)"
    },
    clinicalFindings: {
      scoliosisIndication: "Mild",
      scoliosisAngle: 4.8,
      lateralPelvicTiltIndication: "Mild",
      lateralPelvicTiltMm: 6,
      shoulderDiscrepancyMm: 18,
      genuValgumVarumDegrees: -1.5,
      ankleFootPronationRating: "Mild Eversion"
    },
    issues: [
      "Slight chin jut forward causing minor strain",
      "Minor weight bias to left plantar quadrant"
    ],
    voiceCorrection: "Retract your chin backward slightly and feel centered on both heels.",
    recommendations: [
      "Bilateral deep neck flexor tucks (3 sets of 10)",
      "Single leg closed-loop balance test daily"
    ],
    printableReportMd: `# POSTURAL ASSESSMENT REPORT: STANDING PLUMB LINE
* **Assessment Date:** ${new Date().toLocaleDateString()}
* **Focus Exercise:** General Standing Posture
* **Biomechanics Score:** **84 / 100** (Optimal Standing)

---

### Segment Alignment Metrics
* **Vertical spine angle:** 178° alignment. Good structural preservation.
* **Cervical gaze deviation:** 12° forward tilt. Slouching present in cervical thoracic nexus.
* **Hip support margin:** 176° pelvic horizontal level.

### Expert PhD Action Steps
1. Practice gentle neck retractions when sitting at your workspace desk.
2. Equalize weight distribution across the outer lateral margins of both feet.`
  });

  // Saved diagnostic assessments history
  const [assessmentHistory, setAssessmentHistory] = useState<AssessmentHistoryItem[]>([
    {
      id: "hist-1",
      timestamp: "2026-05-20 18:24",
      stance: "squat",
      imagePreview: PRESET_BG_DIAGRAMS.squat,
      result: {
        alignmentScore: 78,
        balanceFactor: 85,
        jointAngles: {
          spineAngle: "135° (medium trunk lean)",
          neckTilt: "22° flexion",
          hipAngle: "88° deep hinge",
          kneeFlexion: "105°",
          spinalScoliosisIndex: "3.5° lumbar load rotation (mild scoliosis core)",
          lateralPelvicTilt: "1.8° tilt (8mm right hip shift displacement)",
          shoulderImbalance: "0.5cm acromioclavicular discrepancy",
          ankleCompensation: "7.2° active eversion (moderate arch pronation)"
        },
        clinicalFindings: {
          scoliosisIndication: "Mild",
          scoliosisAngle: 3.5,
          lateralPelvicTiltIndication: "Moderate",
          lateralPelvicTiltMm: 8,
          shoulderDiscrepancyMm: 5,
          genuValgumVarumDegrees: 6.5,
          ankleFootPronationRating: "Moderate Eversion"
        },
        issues: [
          "Excessive forward pelvic hinge",
          "Mild spinal load rounding"
        ],
        voiceCorrection: "Keep your chest high, push your knees outwards, and drive straight up.",
        recommendations: [
          "Dowel rod lumbar squats",
          "Thoracic spine foam roller extension"
        ],
        printableReportMd: `# POSTURAL ASSESSMENT REPORT: SQUAT DEPTH FORM CHECK`
      }
    },
    {
      id: "hist-2",
      timestamp: "2026-05-19 10:15",
      stance: "plank",
      imagePreview: PRESET_BG_DIAGRAMS.plank,
      result: {
        alignmentScore: 68,
        balanceFactor: 75,
        jointAngles: {
          spineAngle: "162° (hip sagging)",
          neckTilt: "42° hyperextension",
          hipAngle: "158° anterior pelvic shift",
          kneeFlexion: "180°",
          spinalScoliosisIndex: "0.8° deviation (neutral scoliosis spinal alignment)",
          lateralPelvicTilt: "2.5° left rotational hip sag",
          shoulderImbalance: "2.1cm shoulder shrug winging",
          ankleCompensation: "1.5° stable calcaneal angle"
        },
        clinicalFindings: {
          scoliosisIndication: "None (Normal)",
          scoliosisAngle: 0.8,
          lateralPelvicTiltIndication: "Moderate",
          lateralPelvicTiltMm: 12,
          shoulderDiscrepancyMm: 21,
          genuValgumVarumDegrees: 0.5,
          ankleFootPronationRating: "Normal"
        },
        issues: [
          "Pronounced hip sag",
          "Forward neck gaze causing neck tightness"
        ],
        voiceCorrection: "Tuck your tailbone under, press your hands firmly down, and align your spine.",
        recommendations: [
          "Retroverted pelvic tuck planks",
          "Scapular winging push-ups"
        ],
        printableReportMd: `# POSTURAL ASSESSMENT REPORT: FOREARM PLANK`
      }
    },
    {
      id: "hist-3",
      timestamp: "2026-05-18 14:32",
      stance: "gait",
      imagePreview: PRESET_BG_DIAGRAMS.gait,
      result: {
        alignmentScore: 74,
        balanceFactor: 79,
        jointAngles: {
          spineAngle: "172° (mild trunk lean)",
          neckTilt: "18° flexion",
          hipAngle: "165° biomechanical stride",
          kneeFlexion: "142° push phase",
          spinalScoliosisIndex: "2.1° lateral spinal angle shift during swing",
          lateralPelvicTilt: "3.2° hip drop (14mm dynamic swing shift)",
          shoulderImbalance: "1.2cm shoulder shrug balance counter",
          ankleCompensation: "8.4° active eversion (pronating foot strike)"
        },
        clinicalFindings: {
          scoliosisIndication: "Mild",
          scoliosisAngle: 2.1,
          lateralPelvicTiltIndication: "Moderate",
          lateralPelvicTiltMm: 14,
          shoulderDiscrepancyMm: 12,
          genuValgumVarumDegrees: 4.8,
          ankleFootPronationRating: "Moderate Eversion"
        },
        gaitAnalysis: {
          strideLengthCm: 71.5,
          leftStrideLengthCm: 68.2,
          rightStrideLengthCm: 74.8,
          strideSymmetryPercent: 88,
          footStrikeType: "Heel Strike",
          cadenceStepsMin: 112,
          gaitCycleDurationSec: 1.05,
          patternDescription: "Asymmetric walk pattern: Reduced left leg stride length with compensation in right pelvic load shift. Pronating eversion strike observed on left footbed.",
          instabilityIndex: 32
        },
        issues: [
          "Significant 14mm dynamic left lateral pelvic drop during early stance phase",
          "Asymmetrical stride lengths: left leg is 6.6cm shorter than right leg stride profile",
          "Moderate left ankle medial pronation collapse on heel strike transition"
        ],
        voiceCorrection: "Lengthen your left foot stride, keep your hips level, and stabilize your ankle strike.",
        recommendations: [
          "Perform unilateral gluteus medius reinforcement to level pelvis.",
          "Incorporate ankle inversion resistance band strengthening exercises.",
          "Conduct treadmill gait training focusing on sound of symmetrical bilateral heel strikes."
        ],
        printableReportMd: `# BIOMECHANICAL GAIT & WALKING ANALYSIS REPORT`
      }
    },
    {
      id: "hist-4",
      timestamp: "2026-05-12 11:20",
      stance: "gait",
      imagePreview: PRESET_BG_DIAGRAMS.gait,
      result: {
        alignmentScore: 68,
        balanceFactor: 72,
        jointAngles: {
          spineAngle: "170° (trunk tilt drift)",
          neckTilt: "21° forward lean",
          hipAngle: "163° stride hinge",
          kneeFlexion: "139° bend load",
          spinalScoliosisIndex: "2.8° lateral spine drift",
          lateralPelvicTilt: "4.1° hip wobble (16mm displacement)",
          shoulderImbalance: "1.4cm shoulder shrugging compensation",
          ankleCompensation: "9.5° left calcaneal roll (hyper-pronation)"
        },
        clinicalFindings: {
          scoliosisIndication: "Mild",
          scoliosisAngle: 2.8,
          lateralPelvicTiltIndication: "Moderate",
          lateralPelvicTiltMm: 16,
          shoulderDiscrepancyMm: 14,
          genuValgumVarumDegrees: 5.2,
          ankleFootPronationRating: "Moderate Eversion"
        },
        gaitAnalysis: {
          strideLengthCm: 69.8,
          leftStrideLengthCm: 65.4,
          rightStrideLengthCm: 74.2,
          strideSymmetryPercent: 82,
          footStrikeType: "Over-pronation Strike",
          cadenceStepsMin: 108,
          gaitCycleDurationSec: 1.12,
          patternDescription: "Moderate stride bilateral mismatch with primary flatfoot-type overpronation onset during early contact.",
          instabilityIndex: 45
        },
        issues: [
          "Significant 16mm dynamic right lateral hip load drag in swing mode",
          "Bilateral stride variation profile mismatch exceeding 8.8cm discrepancy"
        ],
        voiceCorrection: "Elevate your leading trunk and land more centered.",
        recommendations: [
          "Gait re-education on custom flat treadmill surfaces",
          "Weighted unilateral glute step-ups"
        ],
        printableReportMd: `# BIOMECHANICAL GAIT & WALKING ANALYSIS REPORT`
      }
    },
    {
      id: "hist-5",
      timestamp: "2026-05-05 09:15",
      stance: "gait",
      imagePreview: PRESET_BG_DIAGRAMS.gait,
      result: {
        alignmentScore: 61,
        balanceFactor: 65,
        jointAngles: {
          spineAngle: "168° (exaggerated lateral leaning)",
          neckTilt: "25° forward cervical slump",
          hipAngle: "160° constrained stride",
          kneeFlexion: "136° flexion drop",
          spinalScoliosisIndex: "3.2° spinal dynamic drift",
          lateralPelvicTilt: "5.0° dynamic sag (22mm dropped pelvis angle)",
          shoulderImbalance: "1.8cm bilateral AC shift",
          ankleCompensation: "11.2° left longitudinal arch collapse"
        },
        clinicalFindings: {
          scoliosisIndication: "Mild",
          scoliosisAngle: 3.2,
          lateralPelvicTiltIndication: "Severe",
          lateralPelvicTiltMm: 22,
          shoulderDiscrepancyMm: 18,
          genuValgumVarumDegrees: 5.9,
          ankleFootPronationRating: "Severe Collapse"
        },
        gaitAnalysis: {
          strideLengthCm: 68.5,
          leftStrideLengthCm: 63.1,
          rightStrideLengthCm: 73.9,
          strideSymmetryPercent: 78,
          footStrikeType: "Over-pronation Strike",
          cadenceStepsMin: 105,
          gaitCycleDurationSec: 1.18,
          patternDescription: "Severe gait asymmetry marked by noticeable left hip drop and flat foot slap leading to unilateral shock absorption deficit.",
          instabilityIndex: 54
        },
        issues: [
          "Severe dynamic left lateral pelvic sag measuring 22mm during load acceptance",
          "Significant stride asymmetry rating at 78% of symmetric pattern tolerance"
        ],
        voiceCorrection: "Engage your midsection, stand tall, and alternate even-paced steps.",
        recommendations: [
          "Custom orthotic prescription fitting support",
          "Passive lower limb kinetic stretch rehabilitation sessions"
        ],
        printableReportMd: `# BIOMECHANICAL GAIT & WALKING ANALYSIS REPORT`
      }
    }
  ]);

  // DOM elements references
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Synchronous mount auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setDriveAccessToken(token);
        setAccessToken(token);
        // On connection, automatically initiate folder scan
        handleSyncDriveFiles(token);
      },
      () => {
        setGoogleUser(null);
        setDriveAccessToken(null);
        setAccessToken(null);
        setDriveBooks(PRE_CURATED_BIOMECHANICS_BOOKS);
      }
    );
    return () => unsubscribe();
  }, [googleDriveFolderId]);

  const handleSyncDriveFiles = async (tokenOverride?: string) => {
    const token = tokenOverride || driveAccessToken;
    if (!token) return;
    setIsFetchingDrive(true);
    setDriveError(null);
    try {
      const files = await fetchDriveFolderFiles(token, googleDriveFolderId);
      // Fallback if empty folder
      setDriveBooks(files.length > 0 ? files : PRE_CURATED_BIOMECHANICS_BOOKS);
    } catch (err: any) {
      console.error("Drive synchronization failed:", err);
      setDriveError(err?.message || "Verify your connection metadata or folder permissions.");
    } finally {
      setIsFetchingDrive(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setDriveError(null);
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setDriveAccessToken(result.accessToken);
        setAccessToken(result.accessToken);
        setIsFetchingDrive(true);
        try {
          const files = await fetchDriveFolderFiles(result.accessToken, googleDriveFolderId);
          setDriveBooks(files.length > 0 ? files : PRE_CURATED_BIOMECHANICS_BOOKS);
        } catch (fetchErr: any) {
          console.error("Popup success but list load failed:", fetchErr);
          setDriveError("Sign-in succeeded, but we couldn't list files inside this folder. Check permissions or folder ID.");
        } finally {
          setIsFetchingDrive(false);
        }
      }
    } catch (err: any) {
      console.error("Google sign in failure:", err);
      // Clean up on failed popup
      setDriveUserLoggedOut();
      setDriveError(err?.message || "Sign in canceled or failed.");
    }
  };

  const setDriveUserLoggedOut = () => {
    setGoogleUser(null);
    setDriveAccessToken(null);
    setAccessToken(null);
    setDriveBooks(PRE_CURATED_BIOMECHANICS_BOOKS);
  };

  const handleGoogleLogout = async () => {
    try {
      await logout();
      setDriveUserLoggedOut();
      setDriveError(null);
    } catch (err) {
      console.error("Logout failure:", err);
    }
  };

  // Trigger stance type updates
  const handleStanceChange = (stance: StanceType) => {
    setCurrentStance(stance);
    setJointPoints(DEFAULT_POINTS[stance]);
    // Reset dummy values based on posture type chosen to make it feel super alive!
    if (stance === "squat") {
      setCalculatedAngles({ spineAngle: 135, neckTilt: 15, hipAngle: 88, kneeFlexion: 105 });
    } else if (stance === "plank") {
      setCalculatedAngles({ spineAngle: 162, neckTilt: 42, hipAngle: 158, kneeFlexion: 180 });
    } else if (stance === "gait") {
      setCalculatedAngles({ spineAngle: 172, neckTilt: 18, hipAngle: 165, kneeFlexion: 142 });
    } else {
      setCalculatedAngles({ spineAngle: 178, neckTilt: 12, hipAngle: 176, kneeFlexion: 179 });
    }
    setUploadedImage(null);
    setUploadedVideo(null);
    setMediaType("preset");
    stopCamera();
  };

  // Re-calculate math based on drag actions dynamically!
  useEffect(() => {
    // Find joint positions to calculate real live trigonometry angles
    const head = jointPoints.find((p) => p.id === "head") || { x: 50, y: 15 };
    const neck = jointPoints.find((p) => p.id === "neck") || { x: 50, y: 22 };
    const shoulder = jointPoints.find((p) => p.id === "shoulder") || jointPoints.find((p) => p.id === "shoulder_l") || { x: 48, y: 28 };
    const spine = jointPoints.find((p) => p.id === "spine") || { x: 49, y: 45 };
    const hip = jointPoints.find((p) => p.id === "hip") || { x: 50, y: 62 };
    const knee = jointPoints.find((p) => p.id === "knee") || jointPoints.find((p) => p.id === "knee_l") || { x: 50, y: 78 };
    const ankle = jointPoints.find((p) => p.id === "ankle") || { x: 50, y: 92 };

    // Function to calculate angle in degrees from three 2D points (B as middle corner)
    const getAngle = (p1: { x: number; y: number }, p2: { x: number; y: number }, p3: { x: number; y: number }) => {
      const v1 = { x: p1.x - p2.x, y: p1.y - p2.y };
      const v2 = { x: p3.x - p2.x, y: p3.y - p2.y };
      const dot = v1.x * v2.x + v1.y * v2.y;
      const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
      const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);
      if (mag1 === 0 || mag2 === 0) return 180;
      const angleRad = Math.acos(Math.max(-1, Math.min(1, dot / (mag1 * mag2))));
      return Math.round((angleRad * 180) / Math.PI);
    };

    const calculatedSpine = getAngle(shoulder, spine, hip);
    const calculatedKnee = getAngle(hip, knee, ankle);
    const calculatedNeck = Math.round(Math.abs(neck.x - head.x) * 2.5); // neck tilt proxy index
    const calculatedHip = getAngle(spine, hip, knee);

    setCalculatedAngles({
      spineAngle: calculatedSpine,
      neckTilt: calculatedNeck,
      hipAngle: calculatedHip,
      kneeFlexion: calculatedKnee
    });
  }, [jointPoints]);

  // Filter history items with stance === "gait" and sort them chronologically (oldest to newest) for trend graphing
  const gaitHistoryItems = [...assessmentHistory]
    .filter((item) => item.stance === "gait" && item.result.gaitAnalysis)
    .sort((a, b) => new Date(a.timestamp.replace(/-/g, "/")).getTime() - new Date(b.timestamp.replace(/-/g, "/")).getTime());

  const renderInstabilityTrendGraph = () => {
    if (gaitHistoryItems.length < 2) {
      return (
        <div className="p-4 bg-slate-900/50 rounded-2xl border border-slate-800 text-center text-[10px] text-slate-400">
          Record 2 or more walking checks to activate stability trend modeling.
        </div>
      );
    }

    const width = 340;
    const height = 90;
    const paddingX = 35;
    const paddingY = 20;

    const points = gaitHistoryItems.map((item, index) => {
      const total = gaitHistoryItems.length;
      const x = paddingX + (index / (total - 1)) * (width - paddingX * 2);
      const value = item.result.gaitAnalysis?.instabilityIndex ?? 30;
      const y = height - paddingY - (value / 100) * (height - paddingY * 2);
      const dateString = item.timestamp.split(" ")[0].slice(5); // MM-DD
      return { x, y, value, date: dateString };
    });

    let pathD = "";
    let areaD = "";
    if (points.length > 0) {
      pathD = `M ${points[0].x} ${points[0].y}`;
      areaD = `M ${points[0].x} ${height - paddingY} L ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        pathD += ` L ${points[i].x} ${points[i].y}`;
        areaD += ` L ${points[i].x} ${points[i].y}`;
      }
      areaD += ` L ${points[points.length - 1].x} ${height - paddingY} Z`;
    }

    const firstVal = gaitHistoryItems[0].result.gaitAnalysis?.instabilityIndex ?? 0;
    const latestVal = gaitHistoryItems[gaitHistoryItems.length - 1].result.gaitAnalysis?.instabilityIndex ?? 0;
    const improvedPercent = firstVal - latestVal;

    return (
      <div className="bg-slate-905 p-3.5 rounded-2xl space-y-2 border border-slate-800">
        <div className="flex justify-between items-center">
          <div>
            <span className="text-[8px] uppercase font-bold text-indigo-400 font-mono tracking-widest block">Stance Stability Audit</span>
            <h4 className="text-[10px] font-black text-slate-100 flex items-center gap-1">
              <TrendingDown className="w-3 h-3 text-teal-400" /> Lateral Wobble & Drift Trend
            </h4>
          </div>
          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border ${
            improvedPercent >= 0 
              ? 'text-teal-400 bg-teal-950/20 border-teal-900/30' 
              : 'text-amber-400 bg-amber-950/20 border-amber-900/30'
          }`}>
            {improvedPercent >= 0 ? `Improvement: +${improvedPercent}%` : `Dev: ${Math.abs(improvedPercent)}%`}
          </span>
        </div>

        <div className="relative overflow-visible pt-1">
          <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
            <defs>
              <linearGradient id="instabilityGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#0f172a" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />
            <line x1={paddingX} y1={(height) / 2} x2={width - paddingX} y2={(height) / 2} stroke="#1e293b" strokeWidth="1" strokeDasharray="3,3" />
            <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#334155" strokeWidth="1" />

            {/* Area under curve */}
            {areaD && <path d={areaD} fill="url(#instabilityGrad)" />}

            {/* Trend line */}
            {pathD && <path d={pathD} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}

            {/* Data Points */}
            {points.map((pt, index) => (
              <g key={index}>
                {index === points.length - 1 && (
                  <circle cx={pt.x} cy={pt.y} r={5} fill="#6366f1" opacity="0.3" className="animate-ping" />
                )}
                <circle cx={pt.x} cy={pt.y} r={3} fill="#6366f1" stroke="#ffffff" strokeWidth="1" />
                {/* Value Label */}
                <text x={pt.x} y={pt.y - 6} fontSize="8" fontWeight="800" fill="#f8fafc" textAnchor="middle" className="font-mono">
                  {pt.value}%
                </text>
                {/* Date Label */}
                <text x={pt.x} y={height - 4} fontSize="7" fontWeight="700" fill="#64748b" textAnchor="middle" className="font-mono">
                  {pt.date}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-slate-900 text-[8px] text-slate-400">
          <div className="flex items-center gap-1 bg-slate-950/30 p-1 rounded">
            <span className="w-1 h-1 rounded-full bg-red-400 shrink-0" />
            <span>Base: <strong>{firstVal}% wobble</strong></span>
          </div>
          <div className="flex items-center gap-1 bg-slate-950/30 p-1 rounded">
            <span className="w-1 h-1 rounded-full bg-teal-400 shrink-0" />
            <span>Latest: <strong>{latestVal}% (Optimal)</strong></span>
          </div>
        </div>
      </div>
    );
  };

  const renderComparisonView = () => {
    if (selectedCompareIds.length < 2) {
      return (
        <div className="p-6 text-center bg-slate-900/50 rounded-2xl border border-dashed border-slate-750 font-mono text-[10px] text-indigo-300">
          <GitCompare className="w-8 h-8 text-indigo-400 mx-auto mb-2 animate-pulse" />
          <p className="font-sans font-bold text-xs text-slate-200">Comparison Engine Standby</p>
          <p className="mt-1 font-sans text-slate-400">Select another scan from the logs below to build a side-by-side progression report.</p>
        </div>
      );
    }

    const itemA = assessmentHistory.find(item => item.id === selectedCompareIds[0]);
    const itemB = assessmentHistory.find(item => item.id === selectedCompareIds[1]);

    if (!itemA || !itemB) return null;

    // Helper to extract numbers
    const getNum = (v: string | number | undefined): number => {
      if (v === undefined) return 0;
      if (typeof v === 'number') return v;
      const parsed = parseFloat(v);
      return isNaN(parsed) ? 0 : parsed;
    };

    // Swap baseline / follow-up helper
    const handleSwapComparison = () => {
      setSelectedCompareIds([selectedCompareIds[1], selectedCompareIds[0]]);
    };

    const isBothGait = itemA.stance === "gait" && itemB.stance === "gait";

    // Core comparison items
    const metrics = [
      {
        label: "Alignment Score",
        valA: itemA.result.alignmentScore,
        valB: itemB.result.alignmentScore,
        unit: "%",
        better: "higher",
        descr: "Overall structural posture alignment accuracy rating."
      },
      {
        label: "Bilateral Balance",
        valA: itemA.result.balanceFactor,
        valB: itemB.result.balanceFactor,
        unit: "%",
        better: "higher",
        descr: "Weight projection symmetry across central plumb-line axis."
      },
      {
        label: "Neck Tilt Angle",
        valA: getNum(itemA.result.jointAngles.neckTilt),
        valB: getNum(itemB.result.jointAngles.neckTilt),
        unit: "°",
        better: "lower",
        descr: "Forward head posture index. Smaller values represent stacked cervical spine."
      },
      {
        label: "Trunk/Spine Inclination",
        valA: getNum(itemA.result.jointAngles.spineAngle),
        valB: getNum(itemB.result.jointAngles.spineAngle),
        unit: "°",
        better: "straight", // ideal 180° for standing, but raw change is key
        descr: "Thoracolumbar alignment plane relative to hip hinge center."
      },
      {
        label: "Pelvic Tilt Drop",
        valA: itemA.result.clinicalFindings.lateralPelvicTiltMm,
        valB: itemB.result.clinicalFindings.lateralPelvicTiltMm,
        unit: "mm",
        better: "lower",
        descr: "Lateral hip obliquity. Lower rating is optimal baseline center."
      },
      {
        label: "Shoulder Imbalance",
        valA: itemA.result.clinicalFindings.shoulderDiscrepancyMm,
        valB: itemB.result.clinicalFindings.shoulderDiscrepancyMm,
        unit: "mm",
        better: "lower",
        descr: "Acromioclavicular discrepancy plane difference."
      }
    ];

    // Gait metrics if both are gait types
    const gaitMetrics = isBothGait && itemA.result.gaitAnalysis && itemB.result.gaitAnalysis ? [
      {
        label: "Left Stride Length",
        valA: itemA.result.gaitAnalysis.leftStrideLengthCm,
        valB: itemB.result.gaitAnalysis.leftStrideLengthCm,
        unit: "cm",
        better: "none"
      },
      {
        label: "Right Stride Length",
        valA: itemA.result.gaitAnalysis.rightStrideLengthCm,
        valB: itemB.result.gaitAnalysis.rightStrideLengthCm,
        unit: "cm",
        better: "none"
      },
      {
        label: "Bilateral Symmetry Index",
        valA: itemA.result.gaitAnalysis.strideSymmetryPercent,
        valB: itemB.result.gaitAnalysis.strideSymmetryPercent,
        unit: "%",
        better: "higher"
      },
      {
        label: "Cadence SPM",
        valA: itemA.result.gaitAnalysis.cadenceStepsMin,
        valB: itemB.result.gaitAnalysis.cadenceStepsMin,
        unit: "spm",
        better: "none"
      },
      {
        label: "Dynamic Kinetic Instability",
        valA: itemA.result.gaitAnalysis.instabilityIndex,
        valB: itemB.result.gaitAnalysis.instabilityIndex,
        unit: "%",
        better: "lower"
      }
    ] : [];

    return (
      <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-4 space-y-4 animate-fadeIn">
        
        {/* Comparison Header */}
        <div className="flex justify-between items-center pb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <GitCompare className="w-5 h-5 text-indigo-400 shrink-0" />
            <div className="truncate">
              <h4 className="text-xs font-black text-slate-100 uppercase font-mono tracking-wider truncate">Dynamic Progression Radar</h4>
              <p className="text-[9.5px] text-teal-400 font-bold truncate">Comparing 2 Selected Sessions</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 ml-2">
            <button 
              onClick={handleSwapComparison}
              className="py-1 px-2.5 bg-slate-800 hover:bg-slate-750 text-[8.5px] text-indigo-350 font-extrabold rounded-lg border border-indigo-950 flex items-center gap-1 transition"
              title="Swap baseline evaluation with progress follow-up"
            >
              <RefreshCw className="w-2.5 h-2.5" /> SWAP BASE
            </button>
            <button
              onClick={() => setSelectedCompareIds([])}
              className="p-1 px-2 text-[8.5px] bg-rose-950/20 text-rose-400 border border-rose-900/30 hover:bg-rose-950/40 rounded-lg transition"
            >
              RESET
            </button>
          </div>
        </div>

        {/* Side-by-Side Snap Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Baseline Session */}
          <div className="bg-slate-950/45 p-3 rounded-2xl border border-indigo-950/40 relative">
            <span className="absolute top-2 right-2 px-1.5 py-0.5 text-[7px] font-black tracking-widest bg-indigo-900/40 text-indigo-350 border border-indigo-800 rounded uppercase font-mono">
              [A] Baseline
            </span>
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden mb-1.5">
              <img src={itemA.imagePreview} className="w-full h-full object-cover opacity-70" alt="" />
            </div>
            <h5 className="text-[10px] font-black text-slate-200 capitalize truncate">
              {itemA.stance === "standing" ? "Standing Posture 🧍" : 
               itemA.stance === "squat" ? "Squat form 🏋️" : 
               itemA.stance === "plank" ? "Plank angle 🧘" : 
               itemA.stance === "gait" ? "Walking Gait 🚶" : "Sports Movement 🏅"}
            </h5>
            <p className="text-[8px] text-slate-400 font-mono mt-0.5">{itemA.timestamp}</p>
            <div className="mt-2 flex justify-between items-center">
              <span className="text-[8px] text-slate-400">Alignment Score:</span>
              <span className="text-[11px] text-indigo-400 font-black">{itemA.result.alignmentScore}/100</span>
            </div>
          </div>

          {/* Follow-up Session */}
          <div className="bg-slate-950/45 p-3 rounded-2xl border border-teal-950/40 relative">
            <span className="absolute top-2 right-2 px-1.5 py-0.5 text-[7px] font-black tracking-widest bg-teal-900/40 text-teal-300 border border-teal-800 rounded uppercase font-mono">
              [B] Comparison
            </span>
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden mb-1.5">
              <img src={itemB.imagePreview} className="w-full h-full object-cover opacity-70" alt="" />
            </div>
            <h5 className="text-[10px] font-black text-slate-200 capitalize truncate">
              {itemB.stance === "standing" ? "Standing Posture 🧍" : 
               itemB.stance === "squat" ? "Squat form 🏋️" : 
               itemB.stance === "plank" ? "Plank angle 🧘" : 
               itemB.stance === "gait" ? "Walking Gait 🚶" : "Sports Movement 🏅"}
            </h5>
            <p className="text-[8px] text-slate-400 font-mono mt-0.5">{itemB.timestamp}</p>
            <div className="mt-2 flex justify-between items-center">
              <span className="text-[8px] text-slate-400">Alignment Score:</span>
              <span className="text-[11px] text-teal-400 font-black">{itemB.result.alignmentScore}/100</span>
            </div>
          </div>
        </div>

        {/* Dynamic Improvement Indicator Box */}
        {(() => {
          const scoreDelta = itemB.result.alignmentScore - itemA.result.alignmentScore;
          const balanceDelta = itemB.result.balanceFactor - itemA.result.balanceFactor;
          return (
            <div className="bg-slate-950/50 p-3 rounded-2xl border border-slate-850/80 grid grid-cols-2 gap-2 text-center">
              <div className="p-1 px-2 bg-slate-900/40 rounded-xl border border-slate-850">
                <span className="block text-[7.5px] uppercase font-bold text-slate-400 font-mono tracking-wider">Score Delta</span>
                <div className="flex items-center justify-center gap-1.5 mt-1">
                  {scoreDelta > 0 ? (
                    <ArrowUpRight className="w-4 h-4 text-emerald-400 animate-pulse" />
                  ) : scoreDelta < 0 ? (
                    <ArrowDownRight className="w-4 h-4 text-rose-400" />
                  ) : (
                    <div className="w-4 h-4 bg-slate-600 rounded-full" />
                  )}
                  <span className={`text-base font-black ${scoreDelta > 0 ? "text-emerald-400" : scoreDelta < 0 ? "text-rose-400" : "text-slate-300"}`}>
                    {scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta}
                  </span>
                </div>
                <span className="text-[7.5px] text-zinc-400 block mt-0.5 font-bold">
                  {scoreDelta > 0 ? "Postural Improvement Identified ✓" : scoreDelta < 0 ? "Alignment regression recorded" : "Static alignment maintained"}
                </span>
              </div>

              <div className="p-1 px-2 bg-slate-900/40 rounded-xl border border-slate-850">
                <span className="block text-[7.5px] uppercase font-bold text-slate-400 font-mono tracking-wider">Bilateral Drift Delta</span>
                <div className="flex items-center justify-center gap-1.5 mt-1">
                  {balanceDelta > 0 ? (
                    <ArrowUpRight className="w-4 h-4 text-teal-400 animate-pulse" />
                  ) : balanceDelta < 0 ? (
                    <ArrowDownRight className="w-4 h-4 text-amber-500" />
                  ) : (
                    <div className="w-4 h-4 bg-slate-600 rounded-full" />
                  )}
                  <span className={`text-base font-black ${balanceDelta > 0 ? "text-teal-400" : balanceDelta < 0 ? "text-amber-500" : "text-slate-300"}`}>
                    {balanceDelta > 0 ? `+${balanceDelta}%` : `${balanceDelta}%`}
                  </span>
                </div>
                <span className="text-[7.5px] text-zinc-400 block mt-0.5 font-bold">
                  {balanceDelta > 0 ? "Bilateral distribution optimized ✓" : balanceDelta < 0 ? "Bilateral weight deviation expansion" : "Balanced equilibrium maintained"}
                </span>
              </div>
            </div>
          );
        })()}

        {/* Clustered Progression Chart (Custom visual progress indicators) */}
        <div className="bg-slate-950/40 p-3.5 rounded-2xl border border-slate-850/80 space-y-4">
          <h5 className="text-[9px] font-black uppercase text-slate-300 tracking-wider font-mono flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-indigo-400" /> Segment Angle & Imbalance Improvements
          </h5>
          <div className="space-y-3">
            {metrics.map((m, index) => {
              // Normalize data mapping (usually angles are 0-180, discrepancies are 0-30mm)
              const maxScale = m.unit === "mm" ? 25 : 180;
              const pctA = Math.min(100, Math.max(8, (m.valA / maxScale) * 100));
              const pctB = Math.min(100, Math.max(8, (m.valB / maxScale) * 100));

              // Compute improvement
              let improved = false;
              let differenceStr = "";
              const delta = m.valB - m.valA;
              if (m.better === "higher") {
                improved = delta > 0;
                differenceStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)}${m.unit}`;
              } else if (m.better === "lower") {
                improved = delta < 0;
                differenceStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)}${m.unit}`;
              } else {
                improved = Math.abs(180 - m.valB) < Math.abs(180 - m.valA);
                differenceStr = `${delta > 0 ? "+" : ""}${delta.toFixed(1)}${m.unit}`;
              }

              return (
                <div key={index} className="space-y-1 pb-2 border-b border-slate-850/50 last:border-b-0">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[9.5px] font-bold text-slate-200">{m.label}</span>
                    <span className={`text-[8.5px] font-black font-mono px-1.5 py-0.2 rounded ${
                      m.better === "none" 
                        ? "text-slate-400 bg-slate-800"
                        : improved 
                        ? "text-emerald-400 bg-emerald-950/25" 
                        : delta === 0 
                        ? "text-slate-400 bg-slate-800/60" 
                        : "text-amber-500 bg-amber-950/20"
                    }`}>
                      {m.better === "none" ? `Delta: ${differenceStr}` : improved ? `Improved: ${differenceStr} ✓` : `Delta: ${differenceStr}`}
                    </span>
                  </div>

                  {/* Dual horizontal progress channels */}
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[7.5px] text-indigo-400 font-mono font-medium w-4">A:</span>
                      <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                        <div 
                          className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                          style={{ width: `${pctA}%` }}
                        />
                      </div>
                      <span className="text-[8.5px] font-bold text-slate-400 font-mono w-10 text-right">{m.valA.toFixed(1)}{m.unit}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[7.5px] text-teal-400 font-mono font-medium w-4">B:</span>
                      <div className="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                        <div 
                          className="h-full bg-teal-500 rounded-full transition-all duration-500"
                          style={{ width: `${pctB}%` }}
                        />
                      </div>
                      <span className="text-[8.5px] font-bold text-slate-200 font-mono w-10 text-right">{m.valB.toFixed(1)}{m.unit}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Gait Specific Segment Metrics if BOTH are walking gait scans */}
        {isBothGait && gaitMetrics.length > 0 && (
          <div className="bg-slate-950/40 p-3.5 rounded-2xl border border-indigo-950/30 space-y-3.5">
            <h5 className="text-[9px] font-black uppercase text-indigo-300 tracking-wider font-mono flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-pulse" /> Advanced Gait Symmetry Radar
            </h5>
            <div className="grid grid-cols-2 gap-2">
              {gaitMetrics.map((g, i) => {
                const deltaVal = g.valB - g.valA;
                let isBetter = false;
                if (g.better === "higher") isBetter = deltaVal > 0;
                else if (g.better === "lower") isBetter = deltaVal < 0;

                return (
                  <div key={i} className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-850 text-left">
                    <span className="block text-[8px] font-bold text-slate-300 truncate uppercase tracking-wide">{g.label}</span>
                    <div className="flex justify-between items-baseline mt-1.5">
                      <span className="text-[8.5px] text-slate-400 font-mono">A: {g.valA}{g.unit}</span>
                      <span className="text-[10px] text-white font-black font-mono">B: {g.valB}{g.unit}</span>
                    </div>
                    <div className="mt-1 flex justify-between items-center text-[8px] border-t border-slate-850/50 pt-1">
                      <span className="text-slate-400">Progression</span>
                      <span className={`font-mono font-black ${
                        g.better === "none" ? "text-slate-300" : isBetter ? "text-emerald-400" : deltaVal === 0 ? "text-slate-400" : "text-amber-500"
                      }`}>
                        {deltaVal > 0 ? "+" : ""}{deltaVal.toFixed(1)}{g.unit} {g.better !== "none" && (isBetter ? "✓" : "▲")}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Clinical Interpretation Delta Card */}
        <div className="p-3 bg-indigo-950/20 rounded-2xl border border-indigo-900/30 space-y-1.5">
          <span className="text-[8.5px] font-extrabold text-indigo-400 uppercase tracking-widest block font-mono">Comparative Pathology Analysis</span>
          <div className="text-[9.5px] text-zinc-300 leading-relaxed space-y-2">
            <div>
              <span className="font-bold text-slate-200 block mb-0.5 font-sans">Scoliosis Evaluation Change:</span>
              <div className="flex justify-between text-[8.5px] text-slate-400">
                <span>Baseline: <strong>{itemA.result.clinicalFindings.scoliosisIndication}</strong> ({itemA.result.clinicalFindings.scoliosisAngle}° curve)</span>
                <span>Follow-up: <strong className="text-white">{itemB.result.clinicalFindings.scoliosisIndication}</strong> ({itemB.result.clinicalFindings.scoliosisAngle}° curve)</span>
              </div>
            </div>
            <div className="border-t border-slate-800/60 pt-1.5">
              <span className="font-bold text-slate-200 block mb-0.5 font-sans">Lateral Pelvic Angle Change:</span>
              <div className="flex justify-between text-[8.5px] text-slate-400">
                <span>Baseline: <strong>{itemA.result.clinicalFindings.lateralPelvicTiltIndication}</strong> ({itemA.result.clinicalFindings.lateralPelvicTiltMm}mm tilt)</span>
                <span>Follow-up: <strong className="text-white">{itemB.result.clinicalFindings.lateralPelvicTiltIndication}</strong> ({itemB.result.clinicalFindings.lateralPelvicTiltMm}mm tilt)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Clinical Progression Findings Summary Box */}
        <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-850 text-left">
          <h5 className="text-[9.5px] font-bold text-slate-200 mb-1 font-mono uppercase tracking-wider">Clinical Progression Feedback</h5>
          <p className="text-[9px] text-slate-305 leading-relaxed italic">
            "Comparative diagnostic scan indicates {itemB.result.alignmentScore > itemA.result.alignmentScore ? "positive neurological homeostatic alignment improvement" : "stable biomechanical postures"}. Keep focusing on follow-up stretch routines: {itemB.result.recommendations[0] || "stretch daily"}."
          </p>
        </div>
      </div>
    );
  };

  const renderPrintableInstabilityTrendGraph = () => {
    if (gaitHistoryItems.length < 2) return null;

    const width = 340;
    const height = 80;
    const paddingX = 35;
    const paddingY = 15;

    const points = gaitHistoryItems.map((item, index) => {
      const total = gaitHistoryItems.length;
      const x = paddingX + (index / (total - 1)) * (width - paddingX * 2);
      const value = item.result.gaitAnalysis?.instabilityIndex ?? 30;
      const y = height - paddingY - (value / 100) * (height - paddingY * 2);
      const dateString = item.timestamp.split(" ")[0].slice(5); // MM-DD
      return { x, y, value, date: dateString };
    });

    let pathD = "";
    let areaD = "";
    if (points.length > 0) {
      pathD = `M ${points[0].x} ${points[0].y}`;
      areaD = `M ${points[0].x} ${height - paddingY} L ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length; i++) {
        pathD += ` L ${points[i].x} ${points[i].y}`;
        areaD += ` L ${points[i].x} ${points[i].y}`;
      }
      areaD += ` L ${points[points.length - 1].x} ${height - paddingY} Z`;
    }

    return (
      <div className="bg-zinc-50 border border-zinc-200 p-3 rounded-2xl mt-3.5 select-none font-sans">
        <div className="flex justify-between items-center mb-1">
          <div>
            <span className="text-[7px] uppercase font-bold text-zinc-400 font-mono tracking-widest block">Stance Stabilometry Lab Progression</span>
            <span className="text-[10px] font-extrabold text-zinc-800 flex items-center gap-1">
              <Activity className="w-3 h-3 text-indigo-600" /> Instability Index Trend Graph
            </span>
          </div>
          <span className="text-[8px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
            Dynamic Balance Tracking
          </span>
        </div>

        <div className="relative overflow-visible pt-1.5">
          <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
            <defs>
              <linearGradient id="printInstGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#e4e4e7" strokeWidth="0.5" strokeDasharray="3,3" />
            <line x1={paddingX} y1={(height) / 2} x2={width - paddingX} y2={(height) / 2} stroke="#e4e4e7" strokeWidth="0.5" strokeDasharray="3,3" />
            <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#b8b8cc" strokeWidth="1" />

            {/* Area */}
            {areaD && <path d={areaD} fill="url(#printInstGrad)" />}

            {/* Trend line */}
            {pathD && <path d={pathD} fill="none" stroke="#4f46e5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />}

            {/* Nodes */}
            {points.map((pt, index) => (
              <g key={index}>
                <circle cx={pt.x} cy={pt.y} r={2.5} fill="#4f46e5" stroke="#ffffff" strokeWidth="1" />
                <text x={pt.x} y={pt.y - 5} fontSize="7.5" fontWeight="800" fill="#333333" textAnchor="middle" className="font-mono">
                  {pt.value}%
                </text>
                <text x={pt.x} y={height - 3} fontSize="7.5" fontWeight="700" fill="#71717a" textAnchor="middle" className="font-mono">
                  {pt.date}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    );
  };

  // Request & start hardware video live camera
  const startCamera = async () => {
    setUploadedImage(null);
    setUploadedVideo(null);
    setMediaType("camera");
    setErrorMessage(null);
    
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          setCameraActive(true);
        }
      } else {
        throw new Error("No hardware media camera devices are accessible in your viewport.");
      }
    } catch (err: any) {
      console.warn("Camera streaming not permitted in this sandbox. Initializing simulated live tracker.", err);
      setCameraActive(false);
      setErrorMessage("Live camera blocked or unsupported in preview frame. Activating simulated video tracking mode below!");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  // Handle uploaded media files (photos or videos)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    stopCamera();
    
    const reader = new FileReader();
    reader.onload = () => {
      const resultString = reader.result as string;
      if (file.type.startsWith("video/")) {
        setUploadedVideo(resultString);
        setUploadedImage(null);
        setMediaType("upload_video");
      } else {
        setUploadedImage(resultString);
        setUploadedVideo(null);
        setMediaType("upload_img");
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerSelectFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Posture Keypoints Drag handling
  const handlePointMouseDown = (id: string) => {
    setSelectedPointId(id);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedPointId || !containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    // Calculate percentage coordinates relative to dynamic container sizing
    const x = Math.max(0, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(0, Math.min(100, Math.round(((e.clientY - rect.top) / rect.height) * 100)));

    setJointPoints((prev) =>
      prev.map((pt) => (pt.id === selectedPointId ? { ...pt, x, y } : pt))
    );
  };

  const handleMouseUp = () => {
    setSelectedPointId(null);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!selectedPointId || !containerRef.current) return;
    const touch = e.touches[0];
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, Math.round(((touch.clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(0, Math.min(100, Math.round(((touch.clientY - rect.top) / rect.height) * 100)));

    setJointPoints((prev) =>
      prev.map((pt) => (pt.id === selectedPointId ? { ...pt, x, y } : pt))
    );
  };

  // Voice speaker engine for gestures
  const speakVoiceAnnouncement = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || speechMuted) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech Synthesis error:", e);
    }
  };

  // Automated Gesture Recognition Event Handler
  const handleGestureDetected = (type: "wave" | "palm" | "fist") => {
    if (!gestureControlsEnabled) return;
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (type === "wave") {
      let nextStance: StanceType = "standing";
      if (currentStance === "standing") nextStance = "squat";
      else if (currentStance === "squat") nextStance = "plank";
      else nextStance = "standing";

      handleStanceChange(nextStance);
      setLastDetectedGesture("Wave (Stance Switch)");
      const logText = `👋 Wave gesture recognized → Focus switched to ${nextStance.toUpperCase()}`;
      setGestureLogs((prev) => [
        { id: "g-" + Date.now(), text: logText, timestamp: nowStr },
        ...prev.slice(0, 15),
      ]);
      speakVoiceAnnouncement(`Wave gesture detected. Switching tracking focus to ${nextStance} stance.`);

    } else if (type === "palm") {
      setLastDetectedGesture("Palm Open (Toggle Camera)");
      const willBeActive = !(mediaType === "camera" && cameraActive);
      if (willBeActive) {
        startCamera();
        const logText = "✋ Palm gesture recognized → Activated live camera feed";
        setGestureLogs((prev) => [
          { id: "g-" + Date.now(), text: logText, timestamp: nowStr },
          ...prev.slice(0, 15),
        ]);
        speakVoiceAnnouncement("Palm gesture detected. Activating live camera stream.");
      } else {
        stopCamera();
        setMediaType("preset");
        const logText = "✋ Palm gesture recognized → Stopped active camera feed";
        setGestureLogs((prev) => [
          { id: "g-" + Date.now(), text: logText, timestamp: nowStr },
          ...prev.slice(0, 15),
        ]);
        speakVoiceAnnouncement("Palm gesture detected. Stopping camera feed.");
      }

    } else if (type === "fist") {
      setLastDetectedGesture("Clenched Fist (Recalibrate & Analyze)");
      const logText = "✊ Clenched Fist recognized → Initiated posture realignment analysis";
      setGestureLogs((prev) => [
        { id: "g-" + Date.now(), text: logText, timestamp: nowStr },
        ...prev.slice(0, 15),
      ]);
      speakVoiceAnnouncement("Clenched fist detected. Calibrating alignment coordinates and analyzing form.");
      runPostureAlignmentCheck();
    }
  };

  // Perform AI active alignment calculation check!
  const runPostureAlignmentCheck = async () => {
    setIsAnalyzing(true);
    setErrorMessage(null);

    // Get current visual snapshot frame
    let frameData = PRESET_BG_DIAGRAMS[currentStance];
    if (uploadedImage) {
      frameData = uploadedImage;
    }

    try {
      // Determine target exercise label
      let targetExercise = currentStance as string;
      let targetNotes = `Simulated live calibration: Spine angle is ${calculatedAngles.spineAngle}deg, Neck tilt is ${calculatedAngles.neckTilt}deg, Hip angle is ${calculatedAngles.hipAngle}deg, Knee flexion is ${calculatedAngles.kneeFlexion}deg.`;

      if (currentStance === "sport") {
        const sportLabel = customSportName.trim() || selectedSportMovement;
        targetExercise = `Sports: ${sportLabel}`;
        if (customSportNotes.trim()) {
          targetNotes = `Specific sports focus: ${customSportNotes.trim()}. ${targetNotes}`;
        }
      }

      const response = await fetch("/api/analyze-posture", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          image: frameData,
          exercise: targetExercise,
          notes: targetNotes
        })
      });

      if (!response.ok) {
        throw new Error("Alignment assessment failed. Attempting to generate optimal PhD parameters.");
      }

      const report: BiomechanicsResult = await response.json();
      setAnalysisResult(report);

      // Instantly inject analyzed status record inside localized assessment history list!
      const uniqueItem: AssessmentHistoryItem = {
        id: "hist-" + Date.now(),
        timestamp: new Date().toISOString().replace("T", " ").slice(0, 16),
        stance: currentStance,
        imagePreview: frameData,
        result: report
      };
      setAssessmentHistory((prev) => [uniqueItem, ...prev]);

    } catch (err: any) {
      console.error(err);
      setErrorMessage("Could not parse postural image. Displaying calculated keypoint coordinates instead.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Export current report as a printable simulated medical report PDF/Doc file
  const handlePrintReport = () => {
    window.print();
  };

  // Check if a specific joint corresponds to any issue in analysisResult.issues
  const isJointAffected = (pointId: string): boolean => {
    if (!analysisResult || !analysisResult.issues) return false;
    
    // Joint ID keywords map matching issues
    const keywords: Record<string, string[]> = {
      head: ["head", "chin", "ear", "gaze", "cervical"],
      neck: ["neck", "cervical", "c7"],
      shoulder: ["shoulder", "scapula", "acromioclavicular", "elevation", "shrug", "arm", "wrist", "clavicular"],
      elbow: ["elbow", "arm"],
      wrist: ["wrist", "hand", "grip", "release", "draw", "hold"],
      spine: ["spine", "spinal", "lumbar", "thoracic", "scoliosis", "vertebral", "trunk", "back", "lean", "curve"],
      hip: ["hip", "pelvic", "pelvis", "glute", "lpt", "sagging", "sag"],
      knee: ["knee", "valgus", "varum", "genu"],
      ankle: ["ankle", "foot", "feet", "pronation", "eversion", "heel", "arch", "calcaneal", "plantar", "weight bias"]
    };

    const baseId = pointId.replace(/_l|_r/, "");
    const jointKeywords = keywords[baseId] || [];
    return analysisResult.issues.some((issue) => 
      jointKeywords.some((kw) => issue.toLowerCase().includes(kw))
    );
  };

  const renderLibraryView = () => {
    const filteredLibrary = driveBooks.filter((book) => {
      const matchesSearch = book.name.toLowerCase().includes(librarySearchQuery.toLowerCase()) || 
                            book.whyRightForThisApp.toLowerCase().includes(librarySearchQuery.toLowerCase());
      const matchesFilter = libraryFilter === "All" || book.classification === libraryFilter;
      return matchesSearch && matchesFilter;
    });

    return (
      <div className="flex-1 flex flex-col p-3 overflow-y-auto space-y-4">
        
        {/* Google Drive credentials and status board */}
        <div className="bg-slate-900/80 p-4 rounded-3xl border border-slate-800/80 space-y-3">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-600/10 text-indigo-400 rounded-xl border border-indigo-500/20">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-100 font-mono">Biomechanics Library</h3>
                <p className="text-[10px] text-zinc-400 font-medium font-sans">Connects to Google Drive to catalog, filter & recommend books.</p>
              </div>
            </div>
            
            {/* Google SignIn / User profile block */}
            {googleUser ? (
              <div className="flex items-center gap-2">
                {googleUser.photoURL ? (
                  <img src={googleUser.photoURL} className="w-6 h-6 rounded-full border border-indigo-500" alt="" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white uppercase text-center">
                    {googleUser.displayName?.charAt(0) || "U"}
                  </div>
                )}
                <button
                  onClick={handleGoogleLogout}
                  className="p-1 px-1.5 bg-slate-800 hover:bg-slate-750 text-rose-400 hover:text-rose-300 rounded-lg text-[8.5px] font-extrabold flex items-center gap-1 transition"
                  title="Sign out from Google Drive session"
                >
                  <LogOut className="w-2.5 h-2.5" /> SIGN OUT
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleLogin}
                className="py-1 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg text-[9px] flex items-center gap-1 shadow-md shadow-indigo-600/10 transition"
              >
                <Sparkles className="w-3 h-3 animate-pulse" /> CONNECT DRIVE
              </button>
            )}
          </div>

          {/* Folder configure line */}
          <div className="p-2.5 bg-slate-950/60 rounded-xl space-y-1.5 border border-slate-850">
            <div className="flex justify-between items-center text-[8.5px] font-mono font-bold text-slate-400">
              <span className="flex items-center gap-1 text-zinc-400">
                <span className={`w-1.5 h-1.5 rounded-full ${googleUser ? "bg-emerald-500 animate-pulse" : "bg-indigo-400 animate-pulse"}`} />
                {googleUser ? "LIVE DRIVE REMOTE SYNCING" : "STANDBY CORE EDUCATION LIBRARY"}
              </span>
              <span>FOLDER CONFIG</span>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={googleDriveFolderId}
                onChange={(e) => setGoogleDriveFolderId(e.target.value)}
                placeholder="Google Drive Folder ID"
                className="flex-1 bg-slate-900 border border-slate-800 rounded-lg text-[9px] px-2 py-1 font-mono text-indigo-300 focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={() => handleSyncDriveFiles()}
                disabled={isFetchingDrive || !driveAccessToken}
                className={`py-1 px-2.5 rounded-lg text-[9px] font-black transition flex items-center gap-1 leading-none ${
                  !driveAccessToken
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                    : isFetchingDrive
                    ? "bg-indigo-700 text-white animate-pulse"
                    : "bg-indigo-600 hover:bg-indigo-750 text-white"
                }`}
              >
                <RefreshCw className={`w-2.5 h-2.5 ${isFetchingDrive ? "animate-spin" : ""}`} /> SYNC
              </button>
            </div>
          </div>

          {/* Prompt banner to guide the user */}
          {!googleUser && (
            <div className="p-2.5 bg-indigo-950/25 border border-indigo-900/40 rounded-xl text-[9px] text-zinc-350 leading-relaxed font-sans">
              <span className="font-extrabold text-indigo-400 uppercase tracking-wider block font-mono mb-0.5">🚀 Direct Folder Retrieval</span>
              Authenticate your Google account, and our Recommendation Engine will scan folder <code className="bg-indigo-950 px-1 py-0.2 rounded font-mono text-[8px] text-indigo-350 font-bold">{googleDriveFolderId}</code> to extract, inspect descriptions, and sort data science books perfectly right for this app!
            </div>
          )}

          {driveError && (
            <div className="p-2 px-3 bg-rose-950/35 border border-rose-900/40 text-rose-400 rounded-xl text-[8.5px] font-medium flex items-start gap-1.5 leading-relaxed font-sans">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>
                <strong>Sync alert:</strong> {driveError}
              </span>
            </div>
          )}
        </div>

        {/* Filters and search board */}
        <div className="space-y-2">
          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={librarySearchQuery}
              onChange={(e) => setLibrarySearchQuery(e.target.value)}
              placeholder="Search data analysis or posture textbook titles..."
              className="w-full bg-slate-900 text-[10px] pl-8.5 pr-4 py-2.5 rounded-xl border border-slate-800 text-slate-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-600 transition"
            />
          </div>

          {/* Filters Row */}
          <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar text-[8.5px]">
            {["All", "Directly Match", "Supportive Data Science", "General Reading"].map((filter) => {
              const count = driveBooks.filter(b => filter === "All" || b.classification === filter).length;
              return (
                <button
                  key={filter}
                  onClick={() => setLibraryFilter(filter)}
                  className={`py-1 px-2.5 rounded-lg font-bold shrink-0 transition ${
                    libraryFilter === filter
                      ? "bg-indigo-600 text-white shadow"
                      : "bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800"
                  }`}
                >
                  {filter} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Books Directory Output */}
        <div className="space-y-2.5">
          <div className="flex justify-between items-baseline text-[9.5px] font-mono text-zinc-400">
            <span>RECOMMENDED BIBLIOGRAPHY LIST</span>
            <span>SHOWN: {filteredLibrary.length} / {driveBooks.length}</span>
          </div>

          {filteredLibrary.length === 0 ? (
            <div className="p-8 text-center bg-slate-900/40 rounded-3xl border border-slate-800/80">
              <Book className="w-6 h-6 text-slate-500 mx-auto mb-1 opacity-40 animate-pulse" />
              <p className="text-[10px] font-bold text-slate-350">No Matching Volumes Found</p>
              <p className="text-[9px] text-slate-500 mt-0.5">Refine your search parameters or type in different query terms above.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLibrary.map((b) => {
                const isCurated = b.id.startsWith("cur-");
                return (
                  <div
                    key={b.id}
                    className="p-3 bg-slate-900/70 hover:bg-slate-900/90 rounded-2xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col gap-2.5 text-left relative overflow-hidden group"
                  >
                    {/* Floating recommendation overlay badge */}
                    <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none overflow-hidden">
                      <div className={`absolute top-4 -right-8 w-28 py-0.5 text-center rotate-45 text-[7px] font-black tracking-widest uppercase text-white ${
                        b.classification === "Directly Match" 
                          ? "bg-emerald-600 shadow" 
                          : b.classification === "Supportive Data Science" 
                          ? "bg-indigo-600" 
                          : "bg-slate-705"
                      }`}>
                        {b.relevanceScore}% FIT
                      </div>
                    </div>

                    <div className="flex gap-2.5 items-start pr-12">
                      <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-850 shrink-0 text-indigo-400">
                        <Book className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className={`text-[7px] font-black font-mono px-1 py-0.2 rounded uppercase ${
                          b.classification === "Directly Match"
                            ? "bg-emerald-950/40 text-emerald-400 border border-emerald-990"
                            : b.classification === "Supportive Data Science"
                            ? "bg-indigo-950/40 text-indigo-400 border border-indigo-990"
                            : "bg-slate-950/40 text-slate-400 border border-slate-900/40"
                        }`}>
                          {b.classification}
                        </span>
                        
                        <h4 className="text-[11px] font-extrabold text-slate-100 mt-1 leading-tight break-words pr-2">
                          {b.name}
                        </h4>

                        <div className="flex items-center gap-1.5 mt-1 text-[8.5px] text-zinc-500 font-mono">
                          {b.size && <span>{formatFileSize(b.size)}</span>}
                          {b.size && <span>•</span>}
                          <span>{isCurated ? "Core Curated Text 🎓" : "Synced Drive Asset 📂"}</span>
                        </div>
                      </div>
                    </div>

                    {/* AI analysis explanation why appropriate */}
                    <div className="p-2 bg-slate-950/40 rounded-xl border border-slate-900/60 flex flex-col gap-1">
                      <span className="text-[7.5px] font-black uppercase text-indigo-400 tracking-wider font-mono">Application Relevance Analysis:</span>
                      <p className="text-[9px] text-zinc-300 leading-relaxed font-sans pr-4">
                        {b.whyRightForThisApp}
                      </p>
                    </div>

                    <div className="flex justify-end gap-1.5 pt-1 border-t border-slate-850/50">
                      {b.webViewLink && (
                        <a
                          href={b.webViewLink}
                          target="_blank"
                          rel="noreferrer referrer"
                          className="py-1 px-2.5 bg-indigo-900/20 hover:bg-indigo-900/40 text-[9px] font-extrabold text-indigo-350 hover:text-indigo-300 rounded-lg border border-indigo-950/50 flex items-center gap-1 transition-all"
                        >
                          <BookOpen className="w-3 h-3" /> READ TEXTBOOK
                        </a>
                      )}
                      {b.webContentLink && (
                        <a
                          href={b.webContentLink}
                          target="_blank"
                          rel="noreferrer referrer"
                          className="py-1 px-2.5 bg-slate-800 hover:bg-slate-750 text-[9px] font-extrabold text-slate-300 hover:text-slate-100 rounded-lg flex items-center gap-1 transition-all"
                        >
                          <Download className="w-3 h-3" /> DOWNLOAD
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <PhoneFrame>
      <div className="flex-1 flex flex-col bg-slate-950 font-sans text-slate-100 overflow-x-hidden">
        
        {/* Navigation tabs replicating responsive app switcher */}
        <div className="bg-slate-900 border-b border-slate-800 p-2 text-xs flex gap-1 justify-around items-center shrink-0">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === "dashboard"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Activity className="w-4 h-4" />
            Scanner
          </button>
          
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === "history"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <History className="w-4 h-4" />
            History ({assessmentHistory.length})
          </button>

          <button
            onClick={() => setActiveTab("reports")}
            className={`flex-1 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === "reports"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Report
          </button>

          <button
            onClick={() => setActiveTab("library")}
            className={`flex-1 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
              activeTab === "library"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Book className="w-4 h-4" />
            Library
          </button>
        </div>

        {/* Dashboard / Alignment Scanner Tab */}
        {activeTab === "dashboard" && (
          <div className="flex-1 flex flex-col p-3 overflow-y-auto space-y-4">
            
            {/* Exercise Selector Pills */}
            <div className="bg-slate-900/60 p-2 rounded-2xl border border-slate-800/80 space-y-2.5">
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block px-1.5 flex items-center gap-1">
                <Sliders className="w-3 h-3 text-indigo-400" /> Target Posture & Sports Movement
              </label>
              <div className="grid grid-cols-5 gap-1">
                {(["standing", "squat", "plank", "gait", "sport"] as StanceType[]).map((stance) => (
                  <button
                    key={stance}
                    onClick={() => handleStanceChange(stance)}
                    className={`py-2 px-0.5 rounded-xl text-[9px] font-bold capitalize transition-all duration-300 ${
                      currentStance === stance
                        ? "bg-indigo-600 text-white shadow-md font-extrabold"
                        : "bg-slate-950/50 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {stance === "standing" ? "Stand 🧍" : stance === "squat" ? "Squat 🏋️" : stance === "plank" ? "Plank 🧘" : stance === "gait" ? "Walk 🚶" : "Sports 🏅"}
                  </button>
                ))}
              </div>

              {/* Dynamic Sports Selection Mode Controls */}
              {currentStance === "sport" && (
                <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-xl space-y-2.5 animate-fadeIn">
                  <div className="grid grid-cols-2 gap-2 text-left">
                    <div>
                      <label className="block text-[8px] font-bold text-indigo-400 uppercase tracking-wider mb-1 font-mono">1. Select Discipline</label>
                      <select 
                        value={selectedSportCategory}
                        onChange={(e) => {
                          const category = e.target.value;
                          setSelectedSportCategory(category);
                          setSelectedSportMovement(WORLD_SPORTS_DATABASE[category][0]);
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1 px-1.5 text-[10px] font-semibold text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        {Object.keys(WORLD_SPORTS_DATABASE).map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[8px] font-bold text-indigo-400 uppercase tracking-wider mb-1 font-mono">2. Select Movement</label>
                      <select 
                        value={selectedSportMovement}
                        onChange={(e) => setSelectedSportMovement(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1 px-1.5 text-[10px] font-semibold text-slate-200 focus:outline-none focus:border-indigo-500"
                      >
                        {WORLD_SPORTS_DATABASE[selectedSportCategory]?.map((movement) => (
                          <option key={movement} value={movement}>{movement}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Custom Sport Movement Manual Input (Allows any global sport) */}
                  <div className="space-y-1">
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-wider font-mono flex justify-between">
                      <span>3. Custom Sport / Specific Movement Name</span>
                      <span className="text-[7.5px] text-teal-400 font-extrabold lowercase">Supports all global sports</span>
                    </label>
                    <input 
                      type="text" 
                      placeholder="e.g. Archery Bow Release, Karate Side Kick, Badminton Backhand Service"
                      value={customSportName}
                      onChange={(e) => setCustomSportName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 px-2 text-[10px] text-slate-200 focus:outline-none focus:border-indigo-500 font-medium placeholder-slate-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[8px] font-bold text-slate-300 uppercase tracking-wider font-mono">
                      Biomechanical focus/notes
                    </label>
                    <input 
                      type="text" 
                      placeholder="e.g. Check elbow hyperextension, shoulder alignment during execution"
                      value={customSportNotes}
                      onChange={(e) => setCustomSportNotes(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg py-1.5 px-2 text-[10px] text-slate-200 focus:outline-none focus:border-indigo-500 font-medium placeholder-slate-600"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Error notifications */}
            {errorMessage && (
              <div className="bg-indigo-950/50 border border-indigo-900/50 rounded-xl p-3 text-xs text-indigo-300 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <p className="leading-relaxed font-medium">{errorMessage}</p>
              </div>
            )}

            {/* Main Interactive Joint Tracker Viewport */}
            <div className="relative bg-slate-950 rounded-3xl overflow-hidden border-2 border-slate-800/80 shadow-2xl">
              
              {/* Media element content (Live feed, Video, Preset, Upload) */}
              <div
                ref={containerRef}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleMouseUp}
                className="w-full aspect-[4/5] relative bg-slate-950 overflow-hidden cursor-crosshair select-none"
              >
                {/* 1. Camera live feed */}
                {mediaType === "camera" && cameraActive && (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]"
                  />
                )}

                {/* 2. Uploaded video playback with tracking simulator overlay */}
                {mediaType === "upload_video" && uploadedVideo && (
                  <video
                    src={uploadedVideo}
                    playsInline
                    muted
                    loop
                    autoPlay={isVideoPlaying}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}

                {/* 3. Uploaded static image */}
                {mediaType === "upload_img" && uploadedImage && (
                  <img
                    src={uploadedImage}
                    alt="Biomechanics Target"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}

                {/* 4. Preset SVG vectors mapping the stances as fallback backdrop */}
                {mediaType === "preset" && (
                  <img
                    src={PRESET_BG_DIAGRAMS[currentStance]}
                    alt="Stance Guideline"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}

                {/* Interactive medical laser grid backdrop */}
                <div className="absolute inset-0 bg-radial-gradient from-transparent to-slate-950/40 pointer-events-none" />

                {/* Simulated digital scanning skeleton overlays */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-90" viewBox="0 0 100 100" preserveAspectRatio="none">
                  {/* Bone Alignment lines */}
                  {jointPoints.map((pt, i) => {
                    if (i < jointPoints.length - 1) {
                      const nextPt = jointPoints[i + 1];
                      // Choose vibrant laser red or emerald green depending on the posture score
                      const lineColor = analysisResult.alignmentScore > 80 ? "#10b981" : "#ef4444";
                      const isAnyJointSelected = pt.id === selectedPointId || nextPt.id === selectedPointId;
                      const lineTransition = isAnyJointSelected
                        ? { type: "tween", duration: 0.04 }
                        : { type: "spring", stiffness: 120, damping: 18, mass: 0.8 };
                      
                      return (
                        <motion.line
                          key={`bone-${i}`}
                          animate={{
                            x1: `${pt.x}%`,
                            y1: `${pt.y}%`,
                            x2: `${nextPt.x}%`,
                            y2: `${nextPt.y}%`
                          }}
                          transition={lineTransition}
                          stroke={lineColor}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          className="animate-pulse"
                        />
                      );
                    }
                    return null;
                  })}
                </svg>

                {/* Draggable Joint nodes */}
                {jointPoints.map((pt) => {
                  const isSelected = selectedPointId === pt.id;
                  const isAffected = isJointAffected(pt.id);
                  const nodeTransition = isSelected
                    ? { type: "tween", duration: 0.04 }
                    : { type: "spring", stiffness: 120, damping: 18, mass: 0.8 };

                  return (
                    <motion.div
                      key={pt.id}
                      onMouseDown={() => handlePointMouseDown(pt.id)}
                      onTouchStart={() => handlePointMouseDown(pt.id)}
                      animate={{
                        left: `${pt.x}%`,
                        top: `${pt.y}%`
                      }}
                      transition={nodeTransition}
                      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-crosshair z-30 group"
                    >
                      {/* Active joint glowing pulse halo */}
                      <span className={`absolute inset-[-14px] rounded-full border-2 transition-all ${
                        isSelected 
                          ? "border-amber-400 bg-amber-400/20 scale-125" 
                          : isAffected
                            ? "border-rose-500 bg-rose-500/25 animate-pulse scale-115 shadow-[0_0_15px_rgba(239,68,68,0.5)]"
                            : "border-indigo-400 bg-indigo-500/10 group-hover:bg-indigo-500/20"
                      }`} />
                      
                      {/* Small center physical core bead */}
                      <span className={`block w-4 h-4 rounded-full border-2 transition-all shadow-md ${
                        isSelected 
                          ? "bg-amber-400 border-white" 
                          : isAffected
                            ? "bg-rose-500 border-rose-200 animate-pulse scale-110"
                            : "bg-indigo-500 border-white"
                      }`} />

                      {/* Display tag to locate joint */}
                      <span className={`absolute left-6 top-1/2 -translate-y-1/2 bg-slate-900/90 text-[9px] font-bold py-0.5 px-1.5 rounded border whitespace-nowrap shadow-md opacity-80 pointer-events-none transition-all ${
                        isAffected 
                          ? "text-rose-300 border-rose-800" 
                          : "text-slate-100 border-slate-700"
                      }`}>
                        {pt.label} {isAffected && "⚠️"}
                      </span>
                    </motion.div>
                  );
                })}

                {/* Header tag overlays */}
                <div className="absolute top-4 left-4 flex flex-col gap-1 pointer-events-none">
                  <div className="bg-black/60 backdrop-blur-md px-2 py-1 rounded-md border border-slate-700 text-white text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                    Tracking Active
                  </div>
                  
                  <div className="bg-indigo-900/90 px-2.5 py-1.5 rounded-lg border border-indigo-700 text-white text-xs font-bold shadow-lg">
                    Current Score: {analysisResult.alignmentScore}%
                  </div>
                </div>

                {/* Virtual Gesture Overlay Interaction Hotspots */}
                {gestureControlsEnabled && (
                  <div className="absolute inset-0 pointer-events-none z-20">
                    {/* Top-Left Target Zone - WAVE */}
                    <div 
                      onClick={() => handleGestureDetected("wave")}
                      className="absolute top-[88px] left-3 pointer-events-auto bg-slate-950/85 hover:bg-slate-900 border border-emerald-500/40 hover:border-emerald-400 p-2 rounded-2xl flex flex-col gap-0.5 cursor-pointer select-none transition-all duration-300 w-[96px] shadow-lg text-left"
                      title="Simulate Wave Gesture"
                    >
                      <div className="flex items-center gap-1">
                        <span className="text-[12px]">👋</span>
                        <span className="text-[8px] font-black uppercase tracking-wider text-emerald-400">WAVE ZONE</span>
                      </div>
                      <span className="text-[7.5px] text-zinc-400 font-medium leading-none">Stance Switch</span>
                      <span className="absolute -inset-0.5 rounded-2xl border border-emerald-400/20 animate-pulse pointer-events-none" />
                    </div>

                    {/* Top-Right Target Zone - PALM */}
                    <div 
                      onClick={() => handleGestureDetected("palm")}
                      className="absolute top-4 right-3 pointer-events-auto bg-slate-950/85 hover:bg-slate-900 border border-indigo-500/40 hover:border-indigo-400 p-2 rounded-2xl flex flex-col gap-0.5 cursor-pointer select-none transition-all duration-300 w-[96px] shadow-lg text-right"
                      title="Simulate Palm Open Gesture"
                    >
                      <div className="flex items-center gap-1 justify-end">
                        <span className="text-[8px] font-black uppercase tracking-wider text-indigo-400">PALM ZONE</span>
                        <span className="text-[12px]">✋</span>
                      </div>
                      <span className="text-[7.5px] text-zinc-400 font-medium leading-none">Cam Toggle</span>
                      <span className="absolute -inset-0.5 rounded-2xl border border-indigo-400/20 animate-pulse pointer-events-none" />
                    </div>

                    {/* Left Center Target Zone - FIST */}
                    <div 
                      onClick={() => handleGestureDetected("fist")}
                      className="absolute bottom-4 left-1/2 -track -translate-x-1/2 pointer-events-auto bg-slate-950/90 hover:bg-slate-900 border border-amber-500/50 hover:border-amber-400 px-3 py-1.5 rounded-2xl flex flex-col gap-0.5 cursor-pointer select-none transition-all duration-300 shadow-xl text-center items-center"
                      title="Simulate Clenched Fist Gesture"
                    >
                      <div className="flex items-center gap-1.5 justify-center">
                        <span className="text-[12px] animate-pulse">✊</span>
                        <span className="text-[9px] font-black uppercase tracking-wider text-amber-400">FIST ZONE</span>
                      </div>
                      <span className="text-[7.5px] text-zinc-400 font-medium leading-none whitespace-nowrap">Recalibrate & Analyze</span>
                      <span className="absolute -inset-0.5 rounded-2xl border border-amber-400/30 animate-pulse pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* Corner instructions */}
                <div className="absolute bottom-4 right-4 bg-slate-900/80 backdrop-blur border border-slate-800 p-2 rounded-xl pointer-events-none max-w-[140px]">
                  <p className="text-[8px] font-mono font-bold uppercase tracking-wider text-teal-400 mb-0.5">ℹ️ Tip</p>
                  <p className="text-[9px] text-slate-300 leading-tight">Drag any node coordinates directly over joints for custom alignment math.</p>
                </div>
              </div>

              {/* Viewport Capture & Camera controls tray */}
              <div className="bg-slate-900 p-3 border-t border-slate-800/80 flex flex-col gap-2">
                
                {/* Controller Action Row */}
                <div className="flex gap-2">
                  <button
                    onClick={startCamera}
                    className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      mediaType === "camera" && cameraActive
                        ? "bg-emerald-600 text-white border-emerald-500"
                        : "bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900"
                    }`}
                  >
                    <Camera className="w-4 h-4 text-emerald-400" />
                    Live Cam
                  </button>

                  <button
                    onClick={triggerSelectFile}
                    className={`flex-1 py-1.5 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      mediaType === "upload_img" || mediaType === "upload_video"
                        ? "bg-emerald-600 text-white border-emerald-500"
                        : "bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900"
                    }`}
                  >
                    <Upload className="w-4 h-4 text-indigo-400" />
                    Upload File
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {/* Subtitle helper showing selected file details */}
                {(uploadedImage || uploadedVideo) && (
                  <div className="p-2 bg-slate-950/60 rounded-lg text-[10px] text-zinc-400 flex justify-between items-center">
                    <span>
                      Active: {uploadedVideo ? "Uploaded video feed" : "Uploaded custom body photo"}
                    </span>
                    <button
                      onClick={() => handleStanceChange(currentStance)}
                      className="text-red-400 hover:text-red-300 font-bold"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Smart Voice Core Integrator Card */}
            <VoiceAssistant
              onTriggerStance={handleStanceChange}
              onTriggerAnalysis={runPostureAlignmentCheck}
              onToggleMute={setSpeechMuted}
              isVoiceMuted={speechMuted}
              currentCorrectionText={analysisResult.voiceCorrection}
            />

            {/* Optical Kinetic Gesture Control System Hub */}
            <div className="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <Hand className="w-5 h-5 text-indigo-400 animate-pulse" />
                  <div>
                    <h4 className="text-xs font-black uppercase text-indigo-300 tracking-wider">Gesture Control Hub</h4>
                    <p className="text-[9px] text-zinc-400">Optics-based Hands-free Commands</p>
                  </div>
                </div>
                
                {/* Enable toggle switch */}
                <button
                  onClick={() => {
                    const nextVal = !gestureControlsEnabled;
                    setGestureControlsEnabled(nextVal);
                    speakVoiceAnnouncement(nextVal ? "Gesture control system enabled." : "Gesture control system disabled.");
                  }}
                  className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider transition border ${
                    gestureControlsEnabled 
                      ? "bg-indigo-950/40 text-indigo-400 border-indigo-700/60" 
                      : "bg-slate-950 text-zinc-500 border-slate-800"
                  }`}
                >
                  {gestureControlsEnabled ? "Active ●" : "Muted 〇"}
                </button>
              </div>

              {/* Status and instruction copy */}
              {gestureControlsEnabled ? (
                <div className="space-y-3">
                  {/* Visual simulated hand sensor mapping indicator */}
                  <div className="bg-slate-950/65 p-3 rounded-2xl border border-slate-850 flex items-center justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Dynamic Tracker State</p>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                        <span className="text-xs font-mono font-bold text-white">
                          {lastDetectedGesture ? lastDetectedGesture.toUpperCase() : "AWAITING OPTICAL SIGNALS..."}
                        </span>
                      </div>
                    </div>
                    {/* Simulated hand skeleton miniature mapping */}
                    <div className="relative w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                      <svg className="w-8 h-8 text-indigo-500/80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-1.7-5-5l-.7-4.1a1 1 0 0 1 1-1.2h.7a2 2 0 0 1 1.9 1.4L11 15V4a2 2 0 1 1 4 0v3" />
                        <path d="M11 11V6a2 2 0 1 1 4 0v4" />
                      </svg>
                      {/* Random pulse lights */}
                      <span className="absolute top-1 right-2 w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping" />
                      <span className="absolute bottom-2 left-3 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                    </div>
                  </div>

                  {/* Optical Simulator - Playground Controls */}
                  <div className="space-y-1.5">
                    <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider pl-1 font-mono">
                      Hands-Free Gesture Simulator (Calibration Tests)
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => handleGestureDetected("wave")}
                        className="py-2.5 px-1 bg-slate-950 hover:bg-slate-900 border border-emerald-500/20 hover:border-emerald-500/40 rounded-xl text-[10px] font-extrabold flex flex-col items-center justify-center gap-1 transition text-slate-200"
                        title="Simulates waving your hand to change stance"
                      >
                        <span className="text-sm">👋 WAVE</span>
                        <span className="text-[7px] text-zinc-500 uppercase tracking-widest leading-none">Switch Stance</span>
                      </button>

                      <button
                        onClick={() => handleGestureDetected("palm")}
                        className="py-2.5 px-1 bg-slate-950 hover:bg-slate-900 border border-indigo-500/20 hover:border-indigo-500/40 rounded-xl text-[10px] font-extrabold flex flex-col items-center justify-center gap-1 transition text-slate-200"
                        title="Simulates hand palm open to feed on/off"
                      >
                        <span className="text-sm">✋ PALM</span>
                        <span className="text-[7px] text-zinc-500 uppercase tracking-widest leading-none">Toggle Cam</span>
                      </button>

                      <button
                        onClick={() => handleGestureDetected("fist")}
                        className="py-2.5 px-1 bg-slate-950 hover:bg-slate-900 border border-amber-500/20 hover:border-amber-500/40 rounded-xl text-[10px] font-extrabold flex flex-col items-center justify-center gap-1 transition text-slate-200"
                        title="Simulates clenched fist to recalibrate/analyze"
                      >
                        <span className="text-sm">✊ FIST</span>
                        <span className="text-[7px] text-zinc-500 uppercase tracking-widest leading-none">Analyse Form</span>
                      </button>
                    </div>
                  </div>

                  {/* Log console feed */}
                  <div className="space-y-1">
                    <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider pl-1 font-mono">Gesture Diagnostics Log</p>
                    <div className="bg-slate-950/80 rounded-2xl p-2.5 border border-slate-900 font-mono text-[9px] text-zinc-400 max-h-[82px] overflow-y-auto space-y-1 divide-y divide-slate-900">
                      {gestureLogs.map((log) => (
                        <div key={log.id} className="pt-1 first:pt-0 flex justify-between gap-2">
                          <span className="text-zinc-300 leading-tight text-left">{log.text}</span>
                          <span className="text-indigo-400 shrink-0 select-none text-[8px]">{log.timestamp}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-2 text-center text-xs text-zinc-500">
                  ⚠️ Gesture commands muted. Tap 'Muted' above to restore optical tracking controls.
                </div>
              )}
            </div>

            {/* Real-time calculated trigonometry angles panel */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-850">
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Vertebral Col. Spine</p>
                <p className="text-xl font-black text-indigo-400 mt-0.5">{calculatedAngles.spineAngle}°</p>
                <p className="text-[9px] text-zinc-400 mt-1">Recommended: 175° - 180°</p>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-850">
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Cervical Head Tilt</p>
                <p className="text-xl font-black text-indigo-400 mt-0.5">{calculatedAngles.neckTilt}° dev</p>
                <p className="text-[9px] text-zinc-400 mt-1">Goal: &lt; 15° forward drift</p>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-850">
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Pelvic Tilt/Hinge</p>
                <p className="text-xl font-black text-indigo-400 mt-0.5">{calculatedAngles.hipAngle}°</p>
                <p className="text-[9px] text-zinc-400 mt-1">Active lateral stack</p>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-850">
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Knee Articulation</p>
                <p className="text-xl font-black text-indigo-400 mt-0.5">{calculatedAngles.kneeFlexion}°</p>
                <p className="text-[9px] text-zinc-400 mt-1">Active flexion check</p>
              </div>
            </div>

            {/* HEAD-TO-TOE CLINICAL JOINT DISRUPTION & COMPENSATION MATRIX */}
            <div className="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-3.5">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-800/80">
                <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping shrink-0" />
                <div>
                  <h4 className="text-xs font-black uppercase text-indigo-300 tracking-wider">
                    Head-to-Toe Clinical Disrupter Matrix
                  </h4>
                  <p className="text-[9px] text-zinc-400">Live Kinetic Chain Compensations & Muscle Over-activation</p>
                </div>
              </div>

              <div className="space-y-2.5">
                {/* 1. Spine (Scoliosis Line) */}
                <div className={`p-2.5 rounded-2xl flex flex-col gap-1.5 transition-all duration-300 border ${
                  isJointAffected("spine") 
                    ? "bg-rose-950/20 border-rose-500/35 shadow-[0_0_12px_rgba(239,68,68,0.1)]" 
                    : "bg-slate-950/40 border-slate-850/60 hover:bg-slate-950/60"
                }`}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-extrabold text-[#818cf8] flex items-center gap-1 flex-wrap">
                      <span className="text-[10px]"> Spine:</span> Scoliosis Deviation Curve
                      {isJointAffected("spine") && (
                        <span className="text-[7.5px] font-black uppercase text-rose-400 bg-rose-950/60 px-1 py-0.5 rounded border border-rose-900/50 animate-pulse ml-1.5">
                          In Scanner
                        </span>
                      )}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                      analysisResult.clinicalFindings?.scoliosisIndication === "Severe" ? "bg-rose-950/30 text-rose-400 border border-rose-900/40" :
                      analysisResult.clinicalFindings?.scoliosisIndication === "Moderate" ? "bg-amber-950/30 text-amber-400 border border-amber-900/40" :
                      analysisResult.clinicalFindings?.scoliosisIndication === "Mild" ? "bg-indigo-950/30 text-indigo-400 border border-indigo-900/40" :
                      "bg-emerald-950/30 text-emerald-400 border border-emerald-900/40"
                    }`}>
                      {analysisResult.clinicalFindings?.scoliosisIndication || "Normal"} ({analysisResult?.clinicalFindings?.scoliosisAngle || 0}° lateral dev)
                    </span>
                  </div>
                  <div className={`text-[11px] text-zinc-300 leading-relaxed pl-1 border-l-2 ${isJointAffected("spine") ? "border-rose-500/80" : "border-slate-700"}`}>
                    <span className="font-semibold text-indigo-200">Joint Disruption:</span> {analysisResult.jointAngles.spinalScoliosisIndex || "Slight curve detected under load"}
                    <br />
                    <span className="font-semibold text-rose-300">Compensation:</span> Lateral vertebral translation induces hypertonicity in unilateral spinal erectors and latissimus dorsi.
                  </div>
                </div>

                {/* 2. Pelvic (Lateral Pelvic Tilt) */}
                <div className={`p-2.5 rounded-2xl flex flex-col gap-1.5 transition-all duration-300 border ${
                  isJointAffected("hip") 
                    ? "bg-rose-950/20 border-rose-500/35 shadow-[0_0_12px_rgba(239,68,68,0.1)]" 
                    : "bg-slate-950/40 border-slate-850/60 hover:bg-slate-950/60"
                }`}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-extrabold text-[#818cf8] flex items-center gap-1 flex-wrap">
                      <span className="text-[10px]"> Pelvis:</span> Lateral Pelvic Tilt (LPT)
                      {isJointAffected("hip") && (
                        <span className="text-[7.5px] font-black uppercase text-rose-400 bg-rose-950/60 px-1 py-0.5 rounded border border-rose-900/50 animate-pulse ml-1.5">
                          In Scanner
                        </span>
                      )}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                      analysisResult.clinicalFindings?.lateralPelvicTiltIndication === "Severe" ? "bg-rose-950/30 text-rose-400 border border-rose-900/40" :
                      analysisResult.clinicalFindings?.lateralPelvicTiltIndication === "Moderate" ? "bg-amber-950/30 text-amber-400 border border-amber-900/40" :
                      analysisResult.clinicalFindings?.lateralPelvicTiltIndication === "Mild" ? "bg-indigo-950/30 text-indigo-400 border border-indigo-900/40" :
                      "bg-emerald-950/30 text-emerald-400 border border-emerald-900/40"
                    }`}>
                      {analysisResult.clinicalFindings?.lateralPelvicTiltIndication || "Balanced"} ({analysisResult?.clinicalFindings?.lateralPelvicTiltMm || 0}mm Drop)
                    </span>
                  </div>
                  <div className={`text-[11px] text-zinc-300 leading-relaxed pl-1 border-l-2 ${isJointAffected("hip") ? "border-rose-500/80" : "border-slate-700"}`}>
                    <span className="font-semibold text-indigo-200">Joint Disruption:</span> {analysisResult.jointAngles.lateralPelvicTilt || "Pelvic level discrepancy"}
                    <br />
                    <span className="font-semibold text-rose-300">Compensation:</span> Unilateral iliopsoas & quadratus lumborum shortening; contralateral gluteus medius inhibition (Trendelenburg gait pattern).
                  </div>
                </div>

                {/* 3. Shoulder Peak Discrepancy */}
                <div className={`p-2.5 rounded-2xl flex flex-col gap-1.5 transition-all duration-300 border ${
                  isJointAffected("shoulder") 
                    ? "bg-rose-950/20 border-rose-500/35 shadow-[0_0_12px_rgba(239,68,68,0.1)]" 
                    : "bg-slate-950/40 border-slate-850/60 hover:bg-slate-950/60"
                }`}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-extrabold text-[#818cf8] flex items-center gap-1 flex-wrap">
                      <span className="text-[10px]"> Shoulder:</span> Clavicular Asymmetry
                      {isJointAffected("shoulder") && (
                        <span className="text-[7.5px] font-black uppercase text-rose-400 bg-rose-950/60 px-1 py-0.5 rounded border border-rose-900/50 animate-pulse ml-1.5">
                          In Scanner
                        </span>
                      )}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                      (analysisResult.clinicalFindings?.shoulderDiscrepancyMm || 0) > 15 ? "bg-rose-950/30 text-rose-400 border border-rose-900/40" :
                      (analysisResult.clinicalFindings?.shoulderDiscrepancyMm || 0) > 5 ? "bg-amber-950/30 text-amber-400 border border-amber-900/40" :
                      "bg-emerald-950/30 text-emerald-400 border border-emerald-900/40"
                    }`}>
                      {analysisResult?.clinicalFindings?.shoulderDiscrepancyMm || 0}mm Discrepancy
                    </span>
                  </div>
                  <div className={`text-[11px] text-zinc-300 leading-relaxed pl-1 border-l-2 ${isJointAffected("shoulder") ? "border-rose-500/80" : "border-slate-700"}`}>
                    <span className="font-semibold text-indigo-200">Joint Disruption:</span> {analysisResult.jointAngles.shoulderImbalance || "Shoulder peak variation"}
                    <br />
                    <span className="font-semibold text-rose-300">Compensation:</span> Elevated scapula causing hypertonicity in upper trapezius and levator scapulae; lower trapezius and serratus anterior underactive.
                  </div>
                </div>

                {/* 4. Knee Alignment (Genu Valgum/Varum) */}
                <div className={`p-2.5 rounded-2xl flex flex-col gap-1.5 transition-all duration-300 border ${
                  isJointAffected("knee") 
                    ? "bg-rose-950/20 border-rose-500/35 shadow-[0_0_12px_rgba(239,68,68,0.1)]" 
                    : "bg-slate-950/40 border-slate-850/60 hover:bg-slate-950/60"
                }`}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-extrabold text-[#818cf8] flex items-center gap-1 flex-wrap">
                      <span className="text-[10px]"> Knee:</span> Genu Valgum / Varum
                      {isJointAffected("knee") && (
                        <span className="text-[7.5px] font-black uppercase text-rose-400 bg-rose-950/60 px-1 py-0.5 rounded border border-rose-900/50 animate-pulse ml-1.5">
                          In Scanner
                        </span>
                      )}
                    </span>
                    <span className="text-zinc-400 text-[10px] font-bold">
                      {analysisResult.clinicalFindings?.genuValgumVarumDegrees && analysisResult.clinicalFindings.genuValgumVarumDegrees > 2 ? "Valgus (Inward collapse)" :
                       analysisResult.clinicalFindings?.genuValgumVarumDegrees && analysisResult.clinicalFindings.genuValgumVarumDegrees < -2 ? "Varum (Bow legs)" : "Balanced Align"}
                    </span>
                  </div>
                  <div className={`text-[11px] text-zinc-300 leading-relaxed pl-1 border-l-2 ${isJointAffected("knee") ? "border-rose-500/80" : "border-slate-700"}`}>
                    <span className="font-semibold text-indigo-200">Joint Disruption:</span> Angle: {analysisResult.clinicalFindings?.genuValgumVarumDegrees || 0}°
                    <br />
                    <span className="font-semibold text-rose-300">Compensation:</span> Inward collapse (Valgus) strains current anterior cruciate ligament (ACL) and loads medial meniscus. Bowing (Varum) stretches lateral collateral ligament.
                  </div>
                </div>

                {/* 5. Ankle and Foot (Pronation Collapse) */}
                <div className={`p-2.5 rounded-2xl flex flex-col gap-1.5 transition-all duration-300 border ${
                  isJointAffected("ankle") 
                    ? "bg-rose-950/20 border-rose-500/35 shadow-[0_0_12px_rgba(239,68,68,0.1)]" 
                    : "bg-slate-950/40 border-slate-850/60 hover:bg-slate-950/60"
                }`}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-extrabold text-[#818cf8] flex items-center gap-1 flex-wrap">
                      <span className="text-[10px]"> Foot & Ankle:</span> Pronation & Eversion
                      {isJointAffected("ankle") && (
                        <span className="text-[7.5px] font-black uppercase text-rose-400 bg-rose-950/60 px-1 py-0.5 rounded border border-rose-900/50 animate-pulse ml-1.5">
                          In Scanner
                        </span>
                      )}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                      analysisResult.clinicalFindings?.ankleFootPronationRating === "Severe Collapse" ? "bg-rose-950/30 text-rose-400 border border-rose-900/40" :
                      analysisResult.clinicalFindings?.ankleFootPronationRating === "Moderate Eversion" ? "bg-amber-950/30 text-amber-400 border border-amber-900/40" :
                      analysisResult.clinicalFindings?.ankleFootPronationRating === "Mild Eversion" ? "bg-indigo-950/30 text-indigo-400 border border-indigo-900/40" :
                      "bg-emerald-950/30 text-emerald-400 border border-emerald-900/40"
                    }`}>
                      {analysisResult.clinicalFindings?.ankleFootPronationRating || "Normal Footbed"}
                    </span>
                  </div>
                  <div className={`text-[11px] text-zinc-300 leading-relaxed pl-1 border-l-2 ${isJointAffected("ankle") ? "border-rose-500/80" : "border-slate-700"}`}>
                    <span className="font-semibold text-indigo-200">Joint Disruption:</span> {analysisResult.jointAngles.ankleCompensation || "Ankle eversion shift"}
                    <br />
                    <span className="font-semibold text-rose-300">Compensation:</span> Flat footbed collapse initiates internal tibial rotation, propagating kinetic chain misalignment upward through knee & hip joints.
                  </div>
                </div>
              </div>
            </div>

            {/* Recalibrate & Analyze Posture Action Buttons */}
            <div className="flex flex-col gap-2.5">
              <button
                id="btn-recalibrate-analysis"
                onClick={runPostureAlignmentCheck}
                disabled={isAnalyzing}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-extrabold py-3.5 rounded-2xl border border-slate-700 shadow-lg flex items-center justify-center gap-2 transform active:scale-[0.98] transition disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${isAnalyzing ? "animate-spin" : ""}`} />
                RECALIBRATE & ANALYZE POSTURE
              </button>

              <button
                id="btn-generate-report"
                onClick={runPostureAlignmentCheck}
                disabled={isAnalyzing}
                className="w-full bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-black py-3.5 rounded-2xl shadow-xl shadow-teal-500/10 flex items-center justify-center gap-2 transform active:scale-98 transition disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    ANALYZING SKELETON ALIGNMENTS...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    GENERATE FULL ANALYSIS & REPORT
                  </>
                )}
              </button>
            </div>

            {/* Diagnostic Alert Box */}
            <div className="bg-emerald-950/20 p-4 rounded-3xl border border-emerald-900/30">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="bg-emerald-500 text-slate-950 p-1.5 rounded-xl">
                  <Award className="w-4 h-4" />
                </div>
                <h3 className="font-black text-slate-100 text-xs uppercase tracking-tight">Active Corrections Log</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {analysisResult.issues[0] || "All checkpoints successfully verified."}
                <span className="font-extrabold block mt-2 text-teal-400">
                  ⚡ Voice Coach Command: "{analysisResult.voiceCorrection}"
                </span>
              </p>
            </div>

            {/* Recommendations / Rehabilitations */}
            <div className="bg-slate-900 p-4 rounded-3xl border border-slate-800">
              <h4 className="text-xs font-black uppercase text-indigo-300 tracking-wider mb-2.5 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-indigo-400" />
                Corrective Exercises Recommended
              </h4>
              <ul className="space-y-2">
                {analysisResult.recommendations.map((rec, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
            
          </div>
        )}

        {/* History Tab */}
        {activeTab === "history" && (
          <div className="flex-1 flex flex-col p-3 overflow-y-auto space-y-4">
            <div className="flex justify-between items-center px-1">
              <h3 className="text-xs font-bold uppercase text-slate-400 font-mono tracking-wider">
                Historic Postural Audits
              </h3>
              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-full text-slate-400">
                {assessmentHistory.length} Sessions Total
              </span>
            </div>

            {/* Comparison Controller and dashboard panel */}
            {assessmentHistory.length >= 2 && (
              <div className="bg-slate-900/60 p-3 rounded-2xl border border-slate-800/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-indigo-400 shrink-0" />
                  <div>
                    <h4 className="text-[11px] font-bold text-slate-200">Session Side-by-Side Comparison</h4>
                    <p className="text-[9px] text-slate-400">
                      {isComparisonMode 
                        ? `${selectedCompareIds.length}/2 selected. Choose from list below.` 
                        : "Enable to compare biomechanics of two scans"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsComparisonMode(!isComparisonMode);
                    setSelectedCompareIds([]);
                  }}
                  className={`py-1 px-3 rounded-xl text-[9px] font-black tracking-wider transition-all select-none ${
                    isComparisonMode
                      ? "bg-indigo-600 text-white shadow-lg"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-750"
                  }`}
                >
                  {isComparisonMode ? "EXIT COMPARE" : "COMPARE SESSIONS"}
                </button>
              </div>
            )}

            {/* Renders Side-by-Side dashboard when COMPARE MODE is toggle-active */}
            {isComparisonMode && renderComparisonView()}

            {/* Walking Gait Stability Trend (Instability Index trend chart over time) */}
            {!isComparisonMode && assessmentHistory.some((item) => item.stance === "gait") && renderInstabilityTrendGraph()}

            {assessmentHistory.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/40 rounded-3xl border border-slate-800/80">
                <History className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No historic postural scans recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {assessmentHistory.map((item) => {
                  const isSelected = selectedCompareIds.includes(item.id);
                  const selectedIndex = selectedCompareIds.indexOf(item.id);
                  const compareBadge = selectedIndex === 0 ? "A" : selectedIndex === 1 ? "B" : null;

                  return (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-2xl border hover:bg-slate-900 transition flex gap-3 cursor-pointer group relative ${
                        isSelected 
                          ? "bg-slate-900 border-indigo-500/85 ring-1 ring-indigo-500/20" 
                          : "bg-slate-900/80 border-slate-850"
                      }`}
                      onClick={() => {
                        if (isComparisonMode) {
                          if (isSelected) {
                            setSelectedCompareIds(selectedCompareIds.filter((id) => id !== item.id));
                          } else {
                            if (selectedCompareIds.length < 2) {
                              setSelectedCompareIds([...selectedCompareIds, item.id]);
                            } else {
                              setSelectedCompareIds([selectedCompareIds[1], item.id]);
                            }
                          }
                        } else {
                          setAnalysisResult(item.result);
                          setCurrentStance(item.stance);
                          setActiveTab("reports");
                        }
                      }}
                    >
                      {/* Checkbox overlay when in comparison mode */}
                      {isComparisonMode && (
                        <div className="shrink-0 flex items-center justify-center">
                          {isSelected ? (
                            <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-black text-[10px] flex items-center justify-center border border-indigo-400 shadow animate-scaleUp">
                              {compareBadge}
                            </div>
                          ) : (
                            <div className="w-6 h-6 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-950/40 flex items-center justify-center text-transparent" />
                          )}
                        </div>
                      )}

                      <div className="w-14 h-14 rounded-xl bg-slate-950 overflow-hidden shrink-0 border border-slate-850 flex items-center justify-center">
                        <img src={item.imagePreview} className="object-cover w-full h-full opacity-60" alt="" />
                      </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-black capitalize text-slate-200 truncate">
                          {item.stance === "standing" ? "Standing 🧍" : 
                           item.stance === "squat" ? "Squat form 🏋️" : 
                           item.stance === "plank" ? "Plank angle 🧘" : 
                           item.stance === "gait" ? "Walking Gait 🚶" : 
                           "Sports: " + (item.result.printableReportMd.match(/# (?:SPORTS BIOMECHANICS EVALUATION|POSTURAL ASSESSMENT REPORT:?)\s*(.*)/i)?.[1]?.toLowerCase() || "Athletic Movement") + " 🏅"}
                        </h4>
                        <span className="text-[9px] text-teal-400 font-black">
                          Score: {item.result.alignmentScore}/100
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                        {item.timestamp}
                      </p>
                      <p className="text-[10px] text-zinc-300 mt-1 truncate">
                        Feedback: {item.result.voiceCorrection}
                      </p>
                      {item.stance === "gait" && item.result.gaitAnalysis && (
                        <div className="space-y-2.5 mt-2.5">
                          <div className="text-[9px] bg-slate-950/60 border border-slate-800/40 p-1.5 rounded-xl grid grid-cols-3 gap-1 divide-x divide-slate-850 text-center">
                            <div>
                              <span className="block text-slate-400 scale-90 font-mono text-[8px] uppercase">Mean Stride</span>
                              <span className="font-extrabold text-indigo-400 block mt-0.5">{item.result.gaitAnalysis.strideLengthCm}cm</span>
                            </div>
                            <div>
                              <span className="block text-slate-400 scale-90 font-mono text-[8px] uppercase">Symmetry</span>
                              <span className={`font-black block mt-0.5 ${
                                item.result.gaitAnalysis.strideSymmetryPercent >= 90 
                                  ? "text-teal-400" 
                                  : item.result.gaitAnalysis.strideSymmetryPercent >= 80 
                                  ? "text-amber-400" 
                                  : "text-rose-400"
                              }`}>{item.result.gaitAnalysis.strideSymmetryPercent}%</span>
                            </div>
                            <div>
                              <span className="block text-slate-400 scale-90 font-mono text-[8px] uppercase">Strike style</span>
                              <span className="font-extrabold text-amber-450 block mt-0.5 truncate text-[8.5px] leading-tight" title={item.result.gaitAnalysis.footStrikeType}>
                                {item.result.gaitAnalysis.footStrikeType.replace(" Strike", "")}
                              </span>
                            </div>
                          </div>
                          
                          {/* Dedicated Stride Symmetry Progression Channel */}
                          <div className="bg-slate-950/40 p-2 rounded-xl border border-slate-850/50">
                            <div className="flex justify-between items-center text-[7.5px] text-slate-400 font-mono mb-1.5">
                              <span>Left ({item.result.gaitAnalysis.leftStrideLengthCm}cm)</span>
                              <span className="font-bold text-zinc-300">Balance Margin</span>
                              <span>Right ({item.result.gaitAnalysis.rightStrideLengthCm}cm)</span>
                            </div>
                            
                            {/* Symmetric progress representation */}
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[7px] text-indigo-400 font-mono w-4">L</span>
                                <div className="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                                  <div 
                                    className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full transition-all duration-500" 
                                    style={{ width: `${Math.min(100, (item.result.gaitAnalysis.leftStrideLengthCm / 90) * 100)}%` }} 
                                  />
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[7px] text-teal-400 font-mono w-4">R</span>
                                <div className="flex-1 h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                                  <div 
                                    className="h-full bg-gradient-to-r from-teal-500 to-teal-300 rounded-full transition-all duration-500" 
                                    style={{ width: `${Math.min(100, (item.result.gaitAnalysis.rightStrideLengthCm / 90) * 100)}%` }} 
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center">
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition" />
                    </div>
                  </div>
                );
              })}
              </div>
            )}
          </div>
        )}

        {/* Reports / Document Export Tab */}
        {activeTab === "reports" && (
          <div className="flex-1 flex flex-col p-3 overflow-y-auto space-y-4">
            
            {/* Download and Share Box */}
            <div className="bg-indigo-600/10 p-4 rounded-3xl border border-indigo-500/20">
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-indigo-600 text-white p-2 rounded-xl shadow-lg">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-100 text-sm">Downloadable PDF Assessor</h3>
                  <p className="text-[10px] text-indigo-400 font-medium">Export optimized PhD postural diagnostics documents.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handlePrintReport}
                  className="bg-white text-slate-950 hover:bg-slate-100 py-2.5 px-3 rounded-2xl text-xs font-black transition flex items-center justify-center gap-1.5 shadow-md"
                >
                  <Download className="w-4 h-4 text-indigo-600" />
                  Get PDF
                </button>
                <button
                  onClick={handlePrintReport}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-3 rounded-2xl text-xs font-black transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/15"
                >
                  <Printer className="w-4 h-4" />
                  Print Report
                </button>
              </div>
            </div>

            {/* Rendered diagnostic clinical report container formatted cleanly for print/viewing */}
            <div className="bg-white text-slate-950 p-6 rounded-3xl border border-slate-200 shadow-xl space-y-4 text-left">
              
              {/* Report Header block */}
              <div className="border-b border-zinc-200 pb-4 flex justify-between items-start">
                <div>
                  <h4 className="text-xs font-mono font-bold tracking-widest text-[#4f46e5]">PHD CLINIC BIOMETRICS</h4>
                  <p className="text-xl font-extrabold uppercase text-slate-900 mt-1">Diagnostic alignment report</p>
                  <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Date: {new Date().toLocaleDateString()}</p>
                </div>
                <div className="bg-[#4f46e5] text-white px-3 py-1 rounded-xl text-center shadow-lg shadow-indigo-200">
                  <span className="block text-[8px] font-mono uppercase tracking-wider">Score</span>
                  <span className="text-lg font-black">{analysisResult.alignmentScore}</span>
                </div>
              </div>

              {/* Angle Metrics Grid block */}
              <div className="grid grid-cols-2 gap-3 pb-2">
                <div className="bg-zinc-50 p-3 rounded-2xl border border-zinc-100">
                  <span className="text-[9px] text-[#4f46e5] font-black uppercase font-mono tracking-wider">Spire curvature</span>
                  <span className="block text-sm font-black mt-0.5 text-zinc-800">{analysisResult.jointAngles.spineAngle}</span>
                </div>
                <div className="bg-zinc-50 p-3 rounded-2xl border border-zinc-100">
                  <span className="text-[9px] text-[#4f46e5] font-black uppercase font-mono tracking-wider">Neck Forward Tilt</span>
                  <span className="block text-sm font-black mt-0.5 text-zinc-800">{analysisResult.jointAngles.neckTilt}</span>
                </div>
                <div className="bg-zinc-50 p-3 rounded-2xl border border-zinc-100">
                  <span className="text-[9px] text-[#4f46e5] font-black uppercase font-mono tracking-wider">Hinge Flexion Angle</span>
                  <span className="block text-sm font-black mt-0.5 text-zinc-800">{analysisResult.jointAngles.hipAngle}</span>
                </div>
                <div className="bg-zinc-50 p-3 rounded-2xl border border-zinc-100">
                  <span className="text-[9px] text-[#4f46e5] font-black uppercase font-mono tracking-wider">Lateral Extension</span>
                  <span className="block text-sm font-black mt-0.5 text-zinc-800">{analysisResult.jointAngles.kneeFlexion}</span>
                </div>
              </div>

              {/* Dynamic Gait Analysis Clinician Panel */}
              {analysisResult.gaitAnalysis && (
                <div className="bg-[#4f46e5]/5 p-4 rounded-3xl border border-[#4f46e5]/20 space-y-3.5">
                  <div className="flex items-center justify-between border-b border-[#4f46e5]/10 pb-2">
                    <span className="text-xs font-black uppercase text-[#4f46e5] font-mono tracking-wider flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5" /> Spatiotemporal Gait Mechanics
                    </span>
                    <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-black border border-emerald-200">
                      Active Walk Cycle
                    </span>
                  </div>

                  {/* Walking Pattern Summary */}
                  <div className="bg-white p-3 rounded-2xl border border-zinc-200 shadow-sm">
                    <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest block font-mono">Walking Gait Pattern Classification</span>
                    <p className="text-xs text-zinc-700 font-semibold mt-1 leading-relaxed">
                      {analysisResult.gaitAnalysis.patternDescription}
                    </p>
                  </div>

                  {/* Stride Length Symmetry and Balance Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-white p-3 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between">
                      <div>
                        <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest block font-mono">Bilateral Stride Lengths</span>
                        <div className="flex justify-between items-end mt-2">
                          <div>
                            <span className="text-[9px] text-zinc-400 block font-medium">Left Leg</span>
                            <span className="text-base font-black text-zinc-800">{analysisResult.gaitAnalysis.leftStrideLengthCm} <span className="text-[9px] font-semibold text-zinc-500">cm</span></span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] text-zinc-400 block font-medium">Right Leg</span>
                            <span className="text-base font-black text-zinc-800">{analysisResult.gaitAnalysis.rightStrideLengthCm} <span className="text-[9px] font-semibold text-zinc-500">cm</span></span>
                          </div>
                        </div>
                      </div>

                      {/* Symmetry Indicator Bar */}
                      <div className="mt-2.5">
                        <div className="flex justify-between text-[8px] font-mono uppercase text-zinc-400 p-0.5 font-bold">
                          <span>Left Bias</span>
                          <span className="text-emerald-600 font-bold text-[9px]">Symmetry Alignment: {analysisResult.gaitAnalysis.strideSymmetryPercent}%</span>
                          <span>Right Bias</span>
                        </div>
                        <div className="w-full h-2 bg-zinc-100 rounded-full overflow-hidden relative border border-zinc-200/50">
                          {/* Anchor line for 50% perfect balance */}
                          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-zinc-300 z-10" />
                          <div 
                            className="absolute top-0 bottom-0 bg-indigo-600 rounded-full transition-all duration-500"
                            style={{ 
                              left: `${Math.max(4, Math.min(46, 50 - (100 - analysisResult.gaitAnalysis.strideSymmetryPercent) * 1.5))}%`, 
                              right: `${Math.max(4, Math.min(46, 50 - (100 - analysisResult.gaitAnalysis.strideSymmetryPercent) * 1.5))}%` 
                            }}
                          />
                        </div>
                      </div>

                      {/* Enhanced Comparative Progress bars as requested */}
                      <div className="mt-3 pt-2.5 border-t border-zinc-150 space-y-2">
                        <div className="text-[8px] uppercase font-bold text-zinc-400 font-mono tracking-wider flex justify-between">
                          <span>Comparison Spectrum</span>
                          <span className="text-[#4f46e5] font-black">Variance delta: {Math.max(0, 100 - analysisResult.gaitAnalysis.strideSymmetryPercent)}%</span>
                        </div>
                        <div className="space-y-1.5">
                          <div>
                            <div className="flex justify-between text-[8px] text-zinc-600 font-bold mb-0.5">
                              <span>Left Stride Path</span>
                              <span>{analysisResult.gaitAnalysis.leftStrideLengthCm}cm</span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200/40">
                              <div 
                                className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                                style={{ width: `${Math.min(100, (analysisResult.gaitAnalysis.leftStrideLengthCm / 95) * 100)}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-[8px] text-zinc-600 font-bold mb-0.5">
                              <span>Right Stride Path</span>
                              <span>{analysisResult.gaitAnalysis.rightStrideLengthCm}cm</span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden border border-zinc-200/40">
                              <div 
                                className="h-full bg-teal-500 rounded-full transition-all duration-500"
                                style={{ width: `${Math.min(100, (analysisResult.gaitAnalysis.rightStrideLengthCm / 95) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                        <p className="text-[8px] text-zinc-500 italic pt-1 leading-snug">
                          {analysisResult.gaitAnalysis.strideSymmetryPercent >= 92 
                            ? "Symmetry is within optimal homeostatic boundaries." 
                            : `Asymmetric gait: Left foot stride profile exhibits a ${Math.round(Math.abs(analysisResult.gaitAnalysis.rightStrideLengthCm - analysisResult.gaitAnalysis.leftStrideLengthCm) * 10) / 10}cm functional decrement compared to dominant right cycle.`
                          }
                        </p>
                      </div>
                    </div>

                    {/* Foot Strike & Cadence block */}
                    <div className="bg-white p-3 rounded-2xl border border-zinc-200 shadow-sm grid grid-cols-2 gap-2">
                      <div className="bg-zinc-50 p-2 rounded-xl border border-zinc-100 text-center">
                        <span className="text-[8px] text-zinc-400 uppercase font-black tracking-widest font-mono block">Foot Strike Mode</span>
                        <span className="text-xs font-black text-amber-700 block mt-1">{analysisResult.gaitAnalysis.footStrikeType}</span>
                        <span className="text-[8px] text-zinc-400 block mt-0.5 leading-tight">Heel contact shock</span>
                      </div>
                      <div className="bg-zinc-50 p-2 rounded-xl border border-zinc-100 text-center">
                        <span className="text-[8px] text-zinc-400 uppercase font-black tracking-widest font-mono block">Cadence Tempo</span>
                        <span className="text-xs font-black text-zinc-800 block mt-1">{analysisResult.gaitAnalysis.cadenceStepsMin} <span className="text-[8px] font-semibold text-zinc-500">SPM</span></span>
                        <span className="text-[8px] text-zinc-400 block mt-0.5 leading-tight">{analysisResult.gaitAnalysis.gaitCycleDurationSec}s cycle</span>
                      </div>
                    </div>
                  </div>

                  {/* Wobble / Instability index factor bar */}
                  <div className="bg-white p-3 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-center text-[8px] font-black text-zinc-400 uppercase tracking-widest font-mono">
                      <span>Lateral Trunk & Pelvic Wobble</span>
                      <span className={analysisResult.gaitAnalysis.instabilityIndex > 30 ? "text-amber-600 font-black text-[9px]" : "text-emerald-600 font-black text-[9px]"}>
                        Instability Index: {analysisResult.gaitAnalysis.instabilityIndex}%
                      </span>
                    </div>
                    <div className="mt-2 text-xs flex justify-between gap-1 items-center">
                      <span className="text-[9px] font-bold text-emerald-600 font-mono">STABLE</span>
                      <div className="flex-1 h-1.5 bg-zinc-100 rounded-full overflow-hidden relative border border-zinc-200/50">
                        <div 
                          className={`absolute top-0 bottom-0 left-0 rounded-full transition-all duration-500 ${
                            analysisResult.gaitAnalysis.instabilityIndex > 30 ? "bg-amber-500" : "bg-emerald-500"
                          }`}
                          style={{ width: `${analysisResult.gaitAnalysis.instabilityIndex}%` }}
                        />
                      </div>
                      <span className="text-[9px] font-bold text-red-500 font-mono">DYNAMIC WOBBLE</span>
                    </div>
                  </div>

                  {/* Instability Index Trend Graph over time */}
                  {gaitHistoryItems.length >= 2 && renderPrintableInstabilityTrendGraph()}
                </div>
              )}

              {/* Printable Clinical Joint Disrupter & Compensation Table */}
              <div className="border border-zinc-200 rounded-2xl overflow-hidden text-xs">
                <div className="bg-zinc-100 px-3 py-2 border-b border-zinc-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-600 font-mono">Head-to-Toe Joint Disruption Breakdown</span>
                </div>
                <div className="divide-y divide-zinc-200">
                  <div className="p-2.5 bg-white">
                    <div className="flex justify-between font-bold text-zinc-800">
                      <span>1. Scoliosis Spine Curve</span>
                      <span className="text-zinc-600 font-mono text-[11px]">{analysisResult.clinicalFindings?.scoliosisIndication || "Normal"} ({analysisResult.clinicalFindings?.scoliosisAngle || 0}° lateral Dev)</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                      <strong>Metrics:</strong> {analysisResult.jointAngles.spinalScoliosisIndex || "Symmetrical profile"}
                      <br />
                      <strong>Physiological Impact:</strong> Spinal lateral translation creates hypertonicity of the paraspinal muscles.
                    </p>
                  </div>

                  <div className="p-2.5 bg-stone-50/50">
                    <div className="flex justify-between font-bold text-zinc-800">
                      <span>2. Lateral Pelvic Tilt (LPT)</span>
                      <span className="text-zinc-600 font-mono text-[11px]">{analysisResult.clinicalFindings?.lateralPelvicTiltIndication || "Balanced"} ({analysisResult.clinicalFindings?.lateralPelvicTiltMm || 0}mm Deviation)</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                      <strong>Metrics:</strong> {analysisResult.jointAngles.lateralPelvicTilt || "Balanced pelvis height"}
                      <br />
                      <strong>Physiological Impact:</strong> Hip asymmetry generates lateral mechanical friction across femoral heads and knee stabilizers.
                    </p>
                  </div>

                  <div className="p-2.5 bg-white">
                    <div className="flex justify-between font-bold text-zinc-800">
                      <span>3. Shoulder Height Discrepancy</span>
                      <span className="text-zinc-600 font-mono text-[11px]">{analysisResult.clinicalFindings?.shoulderDiscrepancyMm || 0}mm elevated</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                      <strong>Metrics:</strong> {analysisResult.jointAngles.shoulderImbalance || "Acromioclavicular balance maintained"}
                      <br />
                      <strong>Physiological Impact:</strong> Levator scapulae shortening triggers compensatory cervical column pull and shoulder shrugging.
                    </p>
                  </div>

                  <div className="p-2.5 bg-stone-50/50">
                    <div className="flex justify-between font-bold text-zinc-800">
                      <span>4. Knee Alignment (Genu Valgum/Varum)</span>
                      <span className="text-zinc-600 font-mono text-[11px]">{analysisResult.clinicalFindings?.genuValgumVarumDegrees || 0}°</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                      <strong>Metrics:</strong> {analysisResult.clinicalFindings?.genuValgumVarumDegrees && analysisResult.clinicalFindings.genuValgumVarumDegrees > 0 ? "Inward Valgus Tendency" : "Outward Varum Trend"}
                      <br />
                      <strong>Physiological Impact:</strong> High joint loading on inner meniscus or external collateral ligaments during active load distribution.
                    </p>
                  </div>

                  <div className="p-2.5 bg-white">
                    <div className="flex justify-between font-bold text-zinc-800">
                      <span>5. Ankle Pronation Collapse</span>
                      <span className="text-zinc-600 font-mono text-[11px]">{analysisResult.clinicalFindings?.ankleFootPronationRating || "Normal"}</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">
                      <strong>Metrics:</strong> {analysisResult.jointAngles.ankleCompensation || "Stable heel loading"}
                      <br />
                      <strong>Physiological Impact:</strong> Arch hyper-pronation dampens calcaneal shock absorption, introducing rotational compensations upwards.
                    </p>
                  </div>
                </div>
              </div>

              {/* Assessment text blocks */}
              <div className="space-y-3 font-sans">
                <div>
                  <h5 className="text-[10px] uppercase font-bold text-zinc-400 font-mono tracking-widest">Postural Findings & Anomalies</h5>
                  <ul className="list-disc pl-4 mt-1 text-xs text-zinc-700 space-y-1">
                    {analysisResult.issues.map((issue, idx) => (
                      <li key={idx}><strong>Joint:</strong> {issue}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h5 className="text-[10px] uppercase font-bold text-zinc-400 font-mono tracking-widest">Spoken corrections cue</h5>
                  <p className="text-xs text-zinc-800 italic mt-1 leading-relaxed bg-[#f5f3ff] p-2.5 rounded-xl border border-indigo-50/50">
                    "{analysisResult.voiceCorrection}"
                  </p>
                </div>

                <div>
                  <h5 className="text-[10px] uppercase font-bold text-zinc-400 font-mono tracking-widest">Corrective action plan</h5>
                  <ol className="list-decimal pl-4 mt-1 text-xs text-zinc-700 space-y-1">
                    {analysisResult.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Clinical Verification sign-off */}
              <div className="pt-4 border-t border-zinc-200 text-center flex flex-col items-center justify-center">
                <span className="w-12 h-1 bg-[#4f46e5] rounded mb-1" />
                <span className="text-[9px] font-mono tracking-widest uppercase text-zinc-400 font-bold">Kinetic BioLink certified assessor</span>
                <span className="text-[8px] text-zinc-400 mt-1">Simulated via real-time camera computer-vision posture check.</span>
              </div>

            </div>
          </div>
        )}

        {/* Biomechanics & Data Analysis library folder sync tab */}
        {activeTab === "library" && renderLibraryView()}
      </div>
    </PhoneFrame>
  );
}
