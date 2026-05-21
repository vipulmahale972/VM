// Google Drive Book Integration and Recommendation Engine

export interface DriveBook {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  webContentLink?: string;
  size?: string;
  iconLink?: string;
  // Dynamic recommendation results
  relevanceScore: number; // 0 - 100
  classification: "Directly Match" | "Supportive Data Science" | "General Reading";
  whyRightForThisApp: string;
}

// Fallback/Curated Books specifically selected for physical analytics & posture data analysis
export const PRE_CURATED_BIOMECHANICS_BOOKS: DriveBook[] = [
  {
    id: "cur-1",
    name: "Biomechanics of Human Movement: Quantitative Postural & Kinematic Analysis.pdf",
    mimeType: "application/pdf",
    relevanceScore: 98,
    classification: "Directly Match",
    whyRightForThisApp: "Directly maps joint point rotations, spinal inclination equations, and gait cadence tracking. Perfect for scanner calibration rules.",
    webViewLink: "https://drive.google.com/open?id=1m8oLmS9sp14RBGBD-3skXWKtVIAqH3Ja"
  },
  {
    id: "cur-2",
    name: "Clinical Postural Assessment: Measuring Spine Angles, Scoliosis Indexes & Shoulder Discrepancies.pdf",
    mimeType: "application/pdf",
    relevanceScore: 95,
    classification: "Directly Match",
    whyRightForThisApp: "Detailed reference for orthopedic indices, lateral pelvic tilt millimeters, and head-to-neck cervical angle calculations.",
    webViewLink: "https://drive.google.com/open?id=1m8oLmS9sp14RBGBD-3skXWKtVIAqH3Ja"
  },
  {
    id: "cur-3",
    name: "Computational Data Analysis for Kinesiology & Human Motion Tracking.pdf",
    mimeType: "application/pdf",
    relevanceScore: 90,
    classification: "Supportive Data Science",
    whyRightForThisApp: "Comprehensive guide to smoothing noisy optical coordinates, filter operations, and trend calculations from skeletal sensors.",
    webViewLink: "https://drive.google.com/open?id=1m8oLmS9sp14RBGBD-3skXWKtVIAqH3Ja"
  },
  {
    id: "cur-4",
    name: "Practical Statistics and Signal Processing for Walking Gait and Cadence Metrics.pdf",
    mimeType: "application/pdf",
    relevanceScore: 88,
    classification: "Supportive Data Science",
    whyRightForThisApp: "Provides the underlying equations for stride symmetry, cadence, and instability variance indices used in our gait tab.",
    webViewLink: "https://drive.google.com/open?id=1m8oLmS9sp14RBGBD-3skXWKtVIAqH3Ja"
  },
  {
    id: "cur-5",
    name: "Advanced Python Algorithms for Computer Vision-Based Joint Detection.pdf",
    mimeType: "application/pdf",
    relevanceScore: 82,
    classification: "Supportive Data Science",
    whyRightForThisApp: "Excellent for developers of this app wanting to extend custom models and automate biomechanical feature extractions.",
    webViewLink: "https://drive.google.com/open?id=1m8oLmS9sp14RBGBD-3skXWKtVIAqH3Ja"
  }
];

// List files from a specific Google Drive folder ID using fetch
export async function fetchDriveFolderFiles(accessToken: string, folderId: string): Promise<DriveBook[]> {
  try {
    // We query files inside the specified folder.
    const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    // Ask for relevant metadata fields
    const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,mimeType,webViewLink,webContentLink,size,iconLink)&pageSize=100`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      }
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("Google Drive API response error:", errText);
      throw new Error(`Drive API returned error code ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const files = data.files || [];

    // Analyze, score, and filter the files
    return files.map((file: any) => {
      const book = analyzeAndScoreBook(file);
      return book;
    });
  } catch (error) {
    console.error("Failed to fetch Google Drive folder files:", error);
    throw error;
  }
}

// Format file size helper
export function formatFileSize(bytesStr?: string): string {
  if (!bytesStr) return "Unknown size";
  const bytes = parseInt(bytesStr, 10);
  if (isNaN(bytes)) return "Unknown size";
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

// Core classification & recommendation engine for data analysis & joint biomechanics
function analyzeAndScoreBook(file: any): DriveBook {
  const nameLower = file.name.toLowerCase();
  let score = 50; // Starting score
  let why = "General workbook or study note found in the shared folder assets.";
  let classification: "Directly Match" | "Supportive Data Science" | "General Reading" = "General Reading";

  // Check matching rules
  const biomechanicsKeywords = [
    "posture", "postural", "alignment", "spine", "scoliosis", "gait", "kine", "biomechanic", 
    "movement", "joint", "shoulder", "pelvic", "hip", "ankle", "cervical", "vertebra", "skeleton",
    "anatomy", "musculoskeletal", "clinical", "orthopedic"
  ];
  
  const statsKeywords = [
    "data", "analysis", "statistics", "statistical", "regression", "quantita", "python", "r ", "machine", 
    "learning", "algorithm", "signal", "processing", "metrics", "graph", "trend", "computational", "measure"
  ];

  const hasBiomech = biomechanicsKeywords.some(kw => nameLower.includes(kw));
  const hasStats = statsKeywords.some(kw => nameLower.includes(kw));

  if (hasBiomech && hasStats) {
    score = 98;
    classification = "Directly Match";
    why = "Incredible combination of movement biomechanics and quantitative analysis. Directly aligns with this application's core data-science features!";
  } else if (hasBiomech) {
    score = 92;
    classification = "Directly Match";
    why = "Outstanding match for skeletal posture tracking, anatomical angles, and joint symmetry parameters evaluated in this scanner.";
  } else if (hasStats) {
    score = 85;
    classification = "Supportive Data Science";
    why = "Excellent guide for structuring database trends, identifying outliers in assessment history, or interpreting posture scoliosis metrics.";
  } else if (nameLower.includes("book") || nameLower.includes("guide") || nameLower.includes("manual") || nameLower.includes("handbook") || nameLower.includes("pdf")) {
    score = 65;
    classification = "General Reading";
    why = "General reference material from the shared folder that can support overall education and study.";
  }

  return {
    id: file.id,
    name: file.name,
    mimeType: file.mimeType,
    webViewLink: file.webViewLink,
    webContentLink: file.webContentLink,
    size: file.size,
    iconLink: file.iconLink,
    relevanceScore: score,
    classification,
    whyRightForThisApp: why
  };
}
