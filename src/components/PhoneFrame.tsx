/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Smartphone, Battery, Wifi, Signal, Monitor, Laptop, ArrowRightLeft } from "lucide-react";

interface PhoneFrameProps {
  children: React.ReactNode;
}

export function PhoneFrame({ children }: PhoneFrameProps) {
  const [deviceMode, setDeviceMode] = useState<"phone" | "tablet" | "responsive">("phone");
  const [currentTime, setCurrentTime] = useState("");
  const [osStyle, setOsStyle] = useState<"ios" | "android">("ios");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-between p-1 sm:p-4 font-sans selection:bg-teal-500 selection:text-slate-950">
      {/* Visual Navigation Header for AI Studio Platform */}
      <header className="w-full max-w-5xl bg-slate-900/60 backdrop-blur-md rounded-2xl p-4 mb-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-teal-500 to-emerald-400 p-2.5 rounded-xl shadow-lg shadow-teal-500/15">
            <Smartphone className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-teal-400 to-emerald-300 bg-clip-text text-transparent">
              Kinetic BioLink™
            </h1>
            <p className="text-xs text-slate-400 font-mono">Cross-platform Biomechanical Posture Tracker</p>
          </div>
        </div>

        {/* Device Viewport Simulation Tools */}
        <div className="flex items-center gap-2 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800/80">
          <button
            onClick={() => setDeviceMode("phone")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
              deviceMode === "phone"
                ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Simulate iOS/Android Mobile Viewport"
          >
            <Smartphone className="w-3.5 h-3.5" />
            Android/iOS View
          </button>
          
          <button
            onClick={() => setDeviceMode("tablet")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
              deviceMode === "tablet"
                ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Simulate Tablet Viewport"
          >
            <Laptop className="w-3.5 h-3.5" />
            Tablet
          </button>

          <button
            onClick={() => setDeviceMode("responsive")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
              deviceMode === "responsive"
                ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-md"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Standard Full Responsive Desktop Viewport"
          >
            <Monitor className="w-3.5 h-3.5" />
            Responsive
          </button>
        </div>

        {/* OS Theme Switcher */}
        {deviceMode !== "responsive" && (
          <button
            onClick={() => setOsStyle((prev) => (prev === "ios" ? "android" : "ios"))}
            className="text-xs font-medium text-teal-400 hover:text-teal-300 transition flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-950/30 border border-teal-900/30"
          >
            <ArrowRightLeft className="w-3 h-3" />
            Style: {osStyle === "ios" ? "Apple iOS" : "Android OS"}
          </button>
        )}
      </header>

      {/* Main Container */}
      <main className="w-full flex-1 flex items-center justify-center py-2 sm:py-6">
        {deviceMode === "responsive" ? (
          <div className="w-full max-w-5xl bg-slate-900/40 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden min-h-[640px] flex flex-col">
            {children}
          </div>
        ) : deviceMode === "tablet" ? (
          /* iPad / Tablet Simulation Frame */
          <div className="w-[768px] h-[1024px] bg-slate-950 rounded-[40px] border-8 border-slate-800 shadow-2xl overflow-hidden flex flex-col relative">
            <div className="h-6 bg-slate-900 flex justify-between items-center px-6 text-[11px] text-slate-400 font-medium">
              <span>{currentTime}</span>
              <div className="flex items-center gap-1.5">
                <Signal className="w-3.5 h-3.5" />
                <Wifi className="w-3.5 h-3.5" />
                <Battery className="w-4 h-4" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-slate-900/30 flex flex-col">
              {children}
            </div>
          </div>
        ) : (
          /* Phone Frame simulation for Android and iOS styling */
          <div className="w-[380px] h-[780px] bg-slate-950 rounded-[50px] border-[12px] border-slate-800 shadow-2xl overflow-hidden flex flex-col relative ring-4 ring-teal-500/10">
            {/* Speaker / Notch Bar */}
            {osStyle === "ios" ? (
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-slate-850 rounded-b-2xl z-55 flex items-center justify-center">
                <div className="w-2.5 h-2.5 bg-slate-900 rounded-full mr-2"></div>
                <div className="w-14 h-1 bg-slate-800 rounded"></div>
              </div>
            ) : (
              /* Punch Hole Camera for Android */
              <div className="absolute top-2 left-6 w-3 h-3 bg-slate-900 rounded-full z-55 border border-slate-800"></div>
            )}

            {/* Simulated Status Bar */}
            <div className="h-8 bg-slate-950 flex justify-between items-center px-6 text-[11px] text-slate-300 font-medium z-50 pt-1.5 select-none">
              <span className={osStyle === "android" ? "pl-4" : ""}>{currentTime}</span>
              <div className="flex items-center gap-1.5">
                <Signal className="w-3.5 h-3.5" />
                <Wifi className="w-3.5 h-3.5" />
                <Battery className="w-4 h-4 text-emerald-400" />
              </div>
            </div>

            {/* Screen Content Wrapper */}
            <div className="flex-1 overflow-y-auto bg-slate-900/10 flex flex-col">
              {children}
            </div>

            {/* Bottom Safe Area / Indicator Bar */}
            <div className="h-5 bg-slate-950 flex items-center justify-center z-50 pb-1 w-full">
              {osStyle === "ios" ? (
                <div className="w-28 h-1 bg-slate-600 rounded-full"></div>
              ) : (
                <div className="flex items-center justify-around w-full px-12 text-slate-500 text-[10px]">
                  <span>◀</span>
                  <span>●</span>
                  <span>■</span>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Shared Footer Information */}
      <footer className="mt-4 text-center">
        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">
          Kinetic BioLink Assessment System Pro • Fully Responsive cross platform Layout
        </p>
      </footer>
    </div>
  );
}
