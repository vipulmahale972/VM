/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Simple singleton style for Gemini to avoid crash if env missing
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      geminiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return geminiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set payload parser with higher limits for raw base64 photo/video uploading
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // API endpoint for postural biomechanics analysis
  app.post("/api/analyze-posture", async (req, res) => {
    try {
      const { image, exercise = "standing", notes = "" } = req.body;

      if (!image) {
        return res.status(400).json({ error: "No posture image data provided." });
      }

      // Check if real Gemini client can be loaded
      const ai = getGeminiClient();

      if (!ai) {
        // Safe, highly realistic biomechanical response when API Key is missing
        console.warn("GEMINI_API_KEY not found or is placeholder. Using simulated top-tier server biomechanical analyzer.");
        
        // Generate dynamic mock results based on the chosen posture type to ensure rich feedback
        const mockResponses: Record<string, any> = {
          squat: {
            alignmentScore: 78,
            balanceFactor: 86,
            jointAngles: {
              spineAngle: "135° (slight spinal flexion)",
              neckTilt: "15° (neutral tilt)",
              hipAngle: "88° (deep flexion)",
              kneeFlexion: "105° (below parallel)",
              spinalScoliosisIndex: "3.5° right lumbar rotation during load",
              lateralPelvicTilt: "1.8° tilt (8mm right hip shift displacement)",
              shoulderImbalance: "0.5cm elevation (near symmetrical)",
              ankleCompensation: "7.2° active pronation collapse at lowest point"
            },
            clinicalFindings: {
              scoliosisIndication: "Mild",
              scoliosisAngle: 3.5,
              lateralPelvicTiltIndication: "Moderate",
              lateralPelvicTiltMm: 8,
              shoulderDiscrepancyMm: 5,
              genuValgumVarumDegrees: 6.5, // Positive value: Knees collapsing inward (Valgus)
              ankleFootPronationRating: "Moderate Eversion"
            },
            issues: [
              "Mild excessive forward lean (trunk flexion)",
              "Knees showing inward collapse valgus posture shift under load (+6.5° dynamic alignment error)",
              "Moderate left ankle pronation compensation and foot arch flattening"
            ],
            voiceCorrection: "Keep your chest tall, push your knees outward to fix valgus, and level your right hip shift.",
            recommendations: [
              "Perform kettlebell goblet squats to encourage torso uprightness.",
              "Incorporate ankle dorsiflexion mobility stretch using a slant board.",
              "Band-resisted squats to reinforce active hip abduction and prevent knee valgus."
            ],
            printableReportMd: `# POSTURAL ASSESSMENT REPORT: SQUAT BIOMECHANICS\n\n* **Assessment Date:** ${new Date().toLocaleDateString()}\n* **Focus Exercise:** Squat Depth Form Check\n* **Biomechanics Score:** **78/100** (Needs Adjustment)\n\n---\n\n### Clinical Alignment Findings\n* **Spinal Rotation (Scoliosis indicator):** 3.5° Lateral Curve load torque — safe but requires glute tracking reinforcement.\n* **Lateral Pelvic Tilt:** 8mm Right Drop — Hip asymmetry is inducing left knee valgus rotation.\n* **Ankle & Foot Pronation:** 7.2° Left arch collapse detected. High compensation observed.\n\n### Strategic Remediations\n1. Use resistance bands around knees to cue actively pushing outward, resolving genu valgus.\n2. Strengthen gluteus medius to suppress unequal pelvic drop during ascent.`
          },
          plank: {
            alignmentScore: 68,
            balanceFactor: 75,
            jointAngles: {
              spineAngle: "162° (hip sagging detected)",
              neckTilt: "42° (excessive neck extension)",
              hipAngle: "158° (anterior pelvic tilt)",
              kneeFlexion: "180° (fully extended)",
              spinalScoliosisIndex: "0.8° deviation (neutral scoliosis)",
              lateralPelvicTilt: "2.5° left rotational hip sag",
              shoulderImbalance: "2.1cm shoulder shrug winging & elevated right clavicle",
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
              "Pronounced pelvis drop (sagging) combined with 12mm lateral pelvic asymmetry",
              "Excessive cervical extension with neck strain alignment (+42° gaze adjustment)",
              "Winging of right scapula with 2.1cm asymmetrical shoulder height compensation"
            ],
            voiceCorrection: "Tuck your tailbone to correct pelvic tilt, lower your eyes to align the neck, and push active shoulders.",
            recommendations: [
              "Perform active retroverted pelvic tuck planks (RKC plank variation).",
              "Execute serratus push-ups to empower shoulder blade stabilization.",
              "Integrate dead-bug core progressions to guard pelvic posture."
            ],
            printableReportMd: `# POSTURAL ASSESSMENT REPORT: FOREARM PLANK ALIGNMENT\n\n* **Assessment Date:** ${new Date().toLocaleDateString()}\n* **Focus Exercise:** Core Stabilizer Assessment\n* **Biomechanics Score:** **68/100** (Below Standard)\n\n---\n\n### Clinical Alignment Findings\n* **Pelvic Disruption:** 12mm Left Lateral Tilt — Core stabilizer weakness found on transversus abdominis.\n* **Scoliosis Spine Index:** 0.8° — Structurally straight spine alignment.\n* **Foot Grounding:** Symmetrical calcaneus angle, normal heel weight loading.\n\n### Strategic Remediations\n1. Squeeze abdominal wall and glutes instantly to tilt pelvis back, aligning lumbar line.\n2. Align gaze directly towards lower thumbs.`
          },
          standing: {
            alignmentScore: 82,
            balanceFactor: 90,
            jointAngles: {
              spineAngle: "176° (mild lumbar lordosis)",
              neckTilt: "28° (moderate forward head lean)",
              hipAngle: "174° (neutral tilt)",
              kneeFlexion: "179° (extended)",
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
              genuValgumVarumDegrees: -1.5, // Slight varum (bowed alignment deviation)
              ankleFootPronationRating: "Mild Eversion"
            },
            issues: [
              "Mild Scoliosis profile with 4.8° bilateral thoracic deviation tilt",
              "Elevated right shoulder apex (1.8cm asymmetry discrepancy)",
              "Lateral pelvic tilt drop of 6mm causing left ankle pronation arch compensation"
            ],
            voiceCorrection: "Elongate your spine, drop your right shoulder, and push weight through your right inner arch.",
            recommendations: [
              "Perform doorframe pectoral stretches daily to ease collar tension.",
              "Incorporate chin tuck repetitions to strengthen deep neck flexors.",
              "Implement single-leg balance stands to level pelvic weight bearing."
            ],
            printableReportMd: `# POSTURAL ASSESSMENT REPORT: STANDING PLUMB LINE\n\n* **Assessment Date:** ${new Date().toLocaleDateString()}\n* **Focus Exercise:** General Standing Posture\n* **Biomechanics Score:** **82/100** (Optimal Alignment)\n\n---\n\n### Clinical Alignment Findings\n* **Spine Alignment (Scoliosis Profile):** 4.8° structural thoracic curve deviation. Indicates mild C-type spinal imbalance.\n* **Pelvis Disruption:** 6mm Left Lateral Tilt. Compensating by shifting weight onto right hip.\n* **Lower Limb Distortions:** Left ankle exhibits 5.1° medial collapse, implying flat foot posture correction exercises needed.\n\n### Strategic Remediations\n1. Use orthotic insoles or complete foot arch strengthening curls (towel scrunches) daily.\n2. Complete side plank hip raises to tone the weak pelvic stabilizers.`
          },
          gait: {
            alignmentScore: 74,
            balanceFactor: 79,
            jointAngles: {
              spineAngle: "172° (mild trunk lean transition)",
              neckTilt: "18° (slight forward head tilt)",
              hipAngle: "165° (stride phase extension)",
              kneeFlexion: "142° (knee absorption swing)",
              spinalScoliosisIndex: "2.1° lateral spinal angle shift during swing",
              lateralPelvicTilt: "3.2° hip drop (14mm dynamic swing shift)",
              shoulderImbalance: "1.2cm shoulder shrug balance counter",
              ankleCompensation: "8.4° active medial pronation (pronating foot strike)"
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
              "Perform unilateral gluteus medius reinforcement (clamshells & side-steps with bands to level pelvis).",
              "Incorporate ankle inversion resistance band strengthening exercises.",
              "Conduct treadmill gait training focusing on sound of symmetrical bilateral heel strikes."
            ],
            printableReportMd: `# BIOMECHANICAL GAIT & WALKING ANALYSIS REPORT\n\n* **Assessment Date:** ${new Date().toLocaleDateString()}\n* **Focus Exercise:** Dynamic Walking Gait Cycle\n* **Biomechanics Score:** **74/100** (Spatiotemporal Deficits)\n\n---\n\n### Gait Pattern Parameters\n* **Stride Length:** 71.5 cm (Symmetry: 88% — Left: 68.2cm, Right: 74.8cm)\n* **Strike Profile:** Rearfoot Heel Strike (Moderate left-foot arch collapse)\n* **Cadence:** 112 steps/min with a 1.05s gate cycle loop.\n\n### Clinical Gait Findings\n* **Pelvic Dynamic Drop:** Left hip drops 14mm during stride load. High lumbar translation torque.\n* **Ankle Stability:** Left ankle pronates 8.4° during landing shock absorption phase.\n\n### Strategic Remediations\n1. Target glute stability to elevate the loading hip during stride.\n2. Utilize custom orthotics to correct left ankle medial eversion.`
          }
        };

        if (exercise.startsWith("Sports:")) {
          const sportName = exercise.replace("Sports:", "").trim();
          const randScore = Math.floor(Math.random() * 15) + 78; // 78 - 93
          const randBalance = Math.floor(Math.random() * 12) + 82; // 82 - 94
          const dynamicReport = {
            alignmentScore: randScore,
            balanceFactor: randBalance,
            jointAngles: {
              spineAngle: "148° (loaded athletic trunk tilt)",
              neckTilt: "15° (neutral gaze engagement)",
              hipAngle: "115° (biomechanical flexion hinge)",
              kneeFlexion: "128° (dynamic force ready phase)",
              spinalScoliosisIndex: "1.4° (neutral load displacement)",
              lateralPelvicTilt: "0.8° tilt (balanced pelvic drive)",
              shoulderImbalance: "1.2cm elevation (dynamic follow-through discrepancy)",
              ankleCompensation: "4.5° pronation (ground force load reaction)"
            },
            clinicalFindings: {
              scoliosisIndication: "None (Normal)",
              scoliosisAngle: 1.4,
              lateralPelvicTiltIndication: "None (Balanced)",
              lateralPelvicTiltMm: 4,
              shoulderDiscrepancyMm: 12,
              genuValgumVarumDegrees: 1.5,
              ankleFootPronationRating: "Normal"
            },
            issues: [
              `Athletic transition: minor kinetic deviation during the crucial execution phase of "${sportName}".`,
              "Slight height variant in shoulder tracking suggesting minor power leakage across upper belt.",
              "Knee/Foot strike alignment indicates heavy traction load requiring glute-to-foot stabilization."
            ],
            voiceCorrection: `Stabilize your core, level your gaze, and maintain positive balance during your "${sportName}" release.`,
            recommendations: [
              `Perform unilateral loading stands to amplify sport-specific balance for "${sportName}".`,
              "Integrate rotational rotary resistance drills to boost pelvic torque power transfer.",
              `Conduct pre-practice mobility stretches for the thoracic belt and hip flexor complexes prior to executing "${sportName}".`
            ],
            printableReportMd: `# SPORTS BIOMECHANICS EVALUATION: ${sportName.toUpperCase()}\n\n* **Assessment Date:** ${new Date().toLocaleDateString()}\n* **Movement Analyzed:** ${sportName}\n* **Form Biomechanics Score:** **${randScore}/100** (Optimal Coordination Rating)\n\n---\n\n### Sports Biomechanics Summary\nExecuting **${sportName}** requires perfect synchronization along the entire kinetic chain. Any disruption in posture or weight distribution can induce performance leaks and repetitive stress loads.\n\n### Detailed Joint & Limb Alignment Findings\n* **Trunk Hinge & Rotation:** Balanced spine angle under high torque. Center of gravity aligns correctly with force transmission planes.\n* **Lower Limb Mechanics:** Left/right knees track cleanly without signs of collapsing valgus inward deviation.\n* **Shoulder & Release Girdle:** Mild elevation tracking deviation found, but shoulder plane is highly clear.\n\n### Strategic Training Remediations\n1. Maintain steady core engagement through your entire follow-through.\n2. Work on single-leg stabilization routines to ground your force execution phase.`
          };
          return res.json({
            ...dynamicReport,
            notice: "POSTURE_SIMULATED_MODE_ACTIVE"
          });
        }

        const result = mockResponses[exercise] || mockResponses["standing"];
        return res.json({
          ...result,
          notice: "POSTURE_SIMULATED_MODE_ACTIVE"
        });
      }

      // Convert the incoming dataUrl to base64 representation
      let base64Data = image;
      let mimeType = "image/jpeg";
      if (image.startsWith("data:")) {
        const parts = image.split(",");
        base64Data = parts[1];
        const match = parts[0].match(/:(.*?);/);
        if (match) {
          mimeType = match[1];
        }
      }

      const promptText = `
        You are an expert PhD Biomechanist, Orthopedic Physical Therapist, and Elite Athletic Posture Coach.
        Analyze the provided image of a human performing or standing in this stance: "${exercise}".
        The user has provided these additional notes or goals: "${notes}".

        Inspect the skeleton's physical alignment, posture angles, vertical line stacked column, balance stability, and joint articulation. Correct any issues.
        Return the biomechanics report matching the JSON schema EXACTLY.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          },
          {
            text: promptText
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              alignmentScore: { 
                type: Type.INTEGER, 
                description: "Overall form score from 0 (poor) to 100 (flawless biomechanics)" 
              },
              balanceFactor: { 
                type: Type.INTEGER, 
                description: "Estimated percentage of weight balance symmetry (0-100)" 
              },
              jointAngles: {
                type: Type.OBJECT,
                properties: {
                  spineAngle: { type: Type.STRING, description: "Detailed spine curvature in degrees with description, e.g. '135° (slight flexion)'" },
                  neckTilt: { type: Type.STRING, description: "Cervical tilt angle, e.g. '12° forward'" },
                  hipAngle: { type: Type.STRING, description: "Pelvic flex or hinge angle" },
                  kneeFlexion: { type: Type.STRING, description: "Knee flexion degree" },
                  spinalScoliosisIndex: { type: Type.STRING, description: "Scoliosis lateral curver deviation description, e.g. '2.5° left lateral deviation'" },
                  lateralPelvicTilt: { type: Type.STRING, description: "Pelvic height variation description, e.g. '1.1° tilt (5mm right elevated)'" },
                  shoulderImbalance: { type: Type.STRING, description: "Acromioclavicular peak discrepancy, e.g. '1.5cm elevated right shoulder'" },
                  ankleCompensation: { type: Type.STRING, description: "Foot pronation or arch collapse description, e.g. '5.4° medial ankle collapse'" }
                },
                required: ["spineAngle", "neckTilt", "hipAngle", "kneeFlexion", "spinalScoliosisIndex", "lateralPelvicTilt", "shoulderImbalance", "ankleCompensation"]
              },
              clinicalFindings: {
                type: Type.OBJECT,
                properties: {
                  scoliosisIndication: { type: Type.STRING, description: "Scoliosis severity indicator: 'Severe' or 'Moderate' or 'Mild' or 'None (Normal)'" },
                  scoliosisAngle: { type: Type.NUMBER, description: "Angle deviation of the spine laterally in degrees" },
                  lateralPelvicTiltIndication: { type: Type.STRING, description: "Pelvic shift severity indicator: 'Severe' or 'Moderate' or 'Mild' or 'None (Balanced)'" },
                  lateralPelvicTiltMm: { type: Type.NUMBER, description: "Estimated physical asymmetry discrepancy gap in millimeters" },
                  shoulderDiscrepancyMm: { type: Type.NUMBER, description: "Physical vertical gap in shoulder height alignment in millimeters" },
                  genuValgumVarumDegrees: { type: Type.NUMBER, description: "Knee internal collapse or bowing angle in degrees (positive for valgus knock-knees, negative for varum bow-legs)" },
                  ankleFootPronationRating: { type: Type.STRING, description: "Foot compensation arch evaluation: 'Normal' or 'Mild Eversion' or 'Moderate Eversion' or 'Severe Collapse'" }
                },
                required: ["scoliosisIndication", "scoliosisAngle", "lateralPelvicTiltIndication", "lateralPelvicTiltMm", "shoulderDiscrepancyMm", "genuValgumVarumDegrees", "ankleFootPronationRating"]
              },
              issues: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Bullet list of specific postural anomalies or mechanical failures"
              },
              voiceCorrection: { 
                type: Type.STRING, 
                description: "Extremely short, clear voice coaching cue to verbally call out of the phone speaker to guide correction instantly (10-15 words max)." 
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Rehabilitation movements or daily corrective stretching exercises"
              },
              printableReportMd: { 
                type: Type.STRING, 
                description: "A beautifully formatted assessment, complete with section titles, metrics tables, and explanations in rich Markdown." 
              }
            },
            required: ["alignmentScore", "balanceFactor", "jointAngles", "clinicalFindings", "issues", "voiceCorrection", "recommendations", "printableReportMd"]
          }
        }
      });

      const responseText = response.text || "{}";
      const reportObject = JSON.parse(responseText.trim());
      return res.json(reportObject);

    } catch (err: any) {
      console.error("Error analyzing posture via Gemini:", err);
      return res.status(500).json({ error: err.message || "Failed to parse biomechanics layout." });
    }
  });

  // Serve static assets in production or use Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Biomechanics Posture server online on port ${PORT}`);
  });
}

startServer();
