/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import React, { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Volume2, VolumeX, Play, MessageSquareCode, Radio, Check } from "lucide-react";
import { StanceType, VoiceCommandItem } from "../types";

interface VoiceAssistantProps {
  onTriggerStance: (stance: StanceType) => void;
  onTriggerAnalysis: () => void;
  onToggleMute: (isMuted: boolean) => void;
  isVoiceMuted: boolean;
  currentCorrectionText: string;
}

const VOICE_COMMANDS_LIST: VoiceCommandItem[] = [
  { phrase: "Change to squat", action: "stance_squat", description: "Switches current tracking to Squat biomechanics." },
  { phrase: "Change to plank", action: "stance_plank", description: "Switches current tracking to Plank core alignment." },
  { phrase: "Activate standing posture", action: "stance_standing", description: "Loads Standing plumb-line alignment stance." },
  { phrase: "Recalibrate joint points", action: "recalibrate_posture", description: "Recalibrates position coordinates based on live feed." },
  { phrase: "Run posture alignment check", action: "trigger_analysis", description: "Calls the posture check to analyze skeletal alignment coordinates." },
  { phrase: "Analyze my form now", action: "trigger_analysis", description: "Performs instant biomechanics postural analysis." },
  { phrase: "Mute voice guidance", action: "command_mute", description: "Silences vocal speech corrections feedback." },
  { phrase: "Unmute voice coach", action: "command_unmute", description: "Enables verbal biomechanical alerts." }
];

export function VoiceAssistant({
  onTriggerStance,
  onTriggerAnalysis,
  onToggleMute,
  isVoiceMuted,
  currentCorrectionText
}: VoiceAssistantProps) {
  const [isListening, setIsListening] = useState(false);
  const [recognizedText, setRecognizedText] = useState("");
  const [speechSupported, setSpeechSupported] = useState(false);
  const [lastExecutedCommand, setLastExecutedCommand] = useState<string>("");
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Synthesis Voices
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        // Prefer clean English voice if available (Google US English, Karen, Samantha etc)
        const defaultVoice = voices.find(v => v.lang.includes("en-US") || v.lang.includes("en-GB")) || voices[0];
        setSelectedVoice(defaultVoice || null);
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Text-to-Speech coaching audio trigger hook
  useEffect(() => {
    if (currentCorrectionText && !isVoiceMuted) {
      speakCorrection(currentCorrectionText);
    }
  }, [currentCorrectionText]);

  // Handle Speech Recognition Setup
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        setSpeechSupported(true);
        const recog = new SpeechRecognition();
        recog.continuous = true;
        recog.interimResults = false;
        recog.lang = "en-US";

        recog.onresult = (event: any) => {
          const resultIndex = event.resultIndex;
          const transcript = event.results[resultIndex][0].transcript.toLowerCase().trim();
          setRecognizedText(transcript);
          executeVoiceCommand(transcript);
        };

        recog.onerror = (e: any) => {
          console.warn("Speech Recognition Error:", e);
          setIsListening(false);
        };

        recog.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recog;
      }
    }

    return () => {
      // Cleanup recognition on unmount
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, []);

  const speakCorrection = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    
    // Stop ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    // High-quality athletic guidance adjustments
    utterance.rate = 0.95; // Slightly slower, encouraging delivery style
    utterance.pitch = 1.0;
    
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (!speechSupported) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setRecognizedText("");
      try {
        recognitionRef.current?.start();
        setIsListening(true);
      } catch (err) {
        console.error("Failed to start speech recognition:", err);
      }
    }
  };

  // Perform vocal action matches
  const executeVoiceCommand = (command: string) => {
    let matched = false;

    if (command.includes("squat")) {
      onTriggerStance("squat");
      setLastExecutedCommand("Changed mode to Squat assessment");
      speakCorrection("Switching biomechanics profile to squat form check.");
      matched = true;
    } else if (command.includes("plank")) {
      onTriggerStance("plank");
      setLastExecutedCommand("Changed mode to Plank assessment");
      speakCorrection("Switching to forearm plank alignment check.");
      matched = true;
    } else if (command.includes("standing") || command.includes("posture")) {
      onTriggerStance("standing");
      setLastExecutedCommand("Changed mode to Standing alignment");
      speakCorrection("Switching to vertical standing plumb line check.");
      matched = true;
    }

    if (command.includes("recalibrate") || command.includes("calibrate") || command.includes("reset points")) {
      onTriggerAnalysis();
      setLastExecutedCommand("Recalibrated joint points and updated alignment!");
      speakCorrection("Recalibrating joint points based on stance data.");
      matched = true;
    } else if (
      command.includes("analyze") ||
      command.includes("check") ||
      command.includes("assess") ||
      command.includes("alignment") ||
      command.includes("run posture")
    ) {
      onTriggerAnalysis();
      setLastExecutedCommand("Triggered Biomechanics Form Analysis!");
      speakCorrection("Initiating structural assessment. Hold current posture.");
      matched = true;
    }

    if (command.includes("mute") || command.includes("silence")) {
      onToggleMute(true);
      setLastExecutedCommand("Auditory assistance muted");
      matched = true;
    } else if (command.includes("unmute") || command.includes("voice")) {
      onToggleMute(false);
      setLastExecutedCommand("Voice guide active");
      speakCorrection("Vocal coaching active.");
      matched = true;
    }

    if (!matched) {
      // Find relative matched command
      setLastExecutedCommand(`Vocal cue detected: "${command}"`);
    }
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800/80 mb-4 shadow-lg shadow-slate-950/20">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isListening ? (
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
            </span>
          ) : (
            <Radio className="w-4 h-4 text-slate-400" />
          )}
          <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-300">
            Voice Command Coach (AI Co-Pilot)
          </h3>
        </div>

        {/* Muted States Toggle */}
        <button
          onClick={() => onToggleMute(!isVoiceMuted)}
          className={`p-1.5 rounded-lg border transition-all ${
            isVoiceMuted
              ? "bg-slate-950 border-slate-800 text-slate-500"
              : "bg-teal-950/20 border-teal-800/30 text-teal-400"
          }`}
          title={isVoiceMuted ? "Unmute Voice Correction" : "Mute Voice Correction"}
        >
          {isVoiceMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Voice Instruction Output display */}
      {currentCorrectionText && (
        <div className="mb-4 p-3 bg-teal-950/20 border border-teal-900/30 rounded-xl relative overflow-hidden group">
          <div className="absolute top-0 bottom-0 left-0 w-1 bg-gradient-to-b from-teal-500 to-emerald-500"></div>
          <div className="flex justify-between items-start gap-1">
            <span className="text-[10px] uppercase font-mono tracking-widest text-teal-400 font-bold block mb-1 flex items-center gap-1">
              <Volume2 className="w-3 h-3 text-teal-400 animate-pulse" /> Spoken Feedback
            </span>
            <button
              onClick={() => speakCorrection(currentCorrectionText)}
              className="text-[10px] text-teal-300 hover:text-teal-200 transition font-mono flex items-center gap-1 bg-teal-900/30 px-1.5 py-0.5 rounded"
            >
              <Play className="w-2.5 h-2.5" /> Replay Voice
            </button>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed italic">
            "{currentCorrectionText}"
          </p>
        </div>
      )}

      {/* Voice Controller */}
      <div className="flex gap-2 mb-3">
        {speechSupported ? (
          <button
            onClick={toggleListening}
            className={`flex-1 py-2 px-3 rounded-xl border font-semibold text-xs transition duration-200 flex items-center justify-center gap-2 ${
              isListening
                ? "bg-rose-500 text-white border-rose-400 animate-pulse font-medium"
                : "bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-900"
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4 text-teal-400" />}
            {isListening ? "Listening (Tap to stop)" : "Speak: Live Vocals Trigger"}
          </button>
        ) : (
          <div className="flex-1 py-2 px-3 rounded-xl bg-slate-950 text-slate-500 border border-slate-900 text-center text-[11px] font-medium font-mono">
            Mic speech API not fully allowed in iframe
          </div>
        )}
      </div>

      {recognizedText && (
        <div className="p-2 mb-3 bg-slate-950 rounded-lg text-[11px] border border-slate-900 text-slate-300">
          <span className="text-slate-500 font-mono">Recognized speech:</span>{" "}
          <strong className="text-teal-400">"{recognizedText}"</strong>
        </div>
      )}

      {/* Auxiliary Command Launcher Panel */}
      <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-900">
        <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2 flex items-center gap-1.5">
          <MessageSquareCode className="w-3.5 h-3.5 text-teal-500/70" />
          Mobile Tap-to-Talk Simulation (Voice Shortcuts)
        </label>
        
        <div className="grid grid-cols-2 gap-1.5">
          {VOICE_COMMANDS_LIST.map((cmd) => (
            <button
              key={cmd.phrase}
              onClick={() => {
                setRecognizedText(cmd.phrase);
                executeVoiceCommand(cmd.phrase);
              }}
              className="py-1.5 px-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white rounded-lg text-[10px] text-left transition border border-slate-800/50 hover:border-teal-500/30 truncate flex items-center justify-between"
              title={cmd.description}
            >
              <span>{cmd.phrase}</span>
              <Play className="w-2 h-2 text-slate-500 group-hover:text-teal-400 flex-shrink-0 ml-1" />
            </button>
          ))}
        </div>

        {lastExecutedCommand && (
          <div className="mt-2.5 pt-2 border-t border-slate-900/80 flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
            <Check className="w-3 h-3 text-emerald-500" />
            {lastExecutedCommand}
          </div>
        )}
      </div>
    </div>
  );
}
