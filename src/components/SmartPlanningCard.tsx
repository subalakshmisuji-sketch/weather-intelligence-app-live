import React from "react";
import {
  Sparkles,
  Shirt,
  Umbrella,
  Activity,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Zap,
} from "lucide-react";
import { AIRecommendation } from "../types/weather";

interface SmartPlanningCardProps {
  recommendation: AIRecommendation | null;
  isLoading: boolean;
  onRefreshAI: () => void;
}

export const SmartPlanningCard: React.FC<SmartPlanningCardProps> = ({
  recommendation,
  isLoading,
  onRefreshAI,
}) => {
  if (isLoading) {
    return (
      <div className="p-6 rounded-sm bg-[#0A0D14] border border-white/10 text-[#E0E2E6] space-y-4 animate-pulse font-mono">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="text-[10px] uppercase tracking-[0.3em] text-[#6A7180]">AI Intelligence Processing...</div>
          <RefreshCw className="w-4 h-4 animate-spin text-white" />
        </div>
        <div className="h-16 bg-white/5 rounded-xs" />
      </div>
    );
  }

  if (!recommendation) return null;

  const score = Math.max(1, Math.min(10, recommendation.activityScore || 7));

  return (
    <div className="relative overflow-hidden rounded-sm bg-[#0A0D14] border border-white/10 p-6 sm:p-8 text-[#E0E2E6] shadow-2xl space-y-6">
      {/* Editorial Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xs bg-white/10 text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-xs uppercase tracking-[0.3em] text-white font-mono">
                AI Intelligence Report
              </h3>
              {recommendation.isAiGenerated ? (
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-xs text-[9px] font-mono font-bold uppercase tracking-widest bg-white/10 text-white border border-white/20">
                  <Zap className="w-2.5 h-2.5 text-slate-300" />
                  <span>Gemini</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-xs text-[9px] font-mono text-[#6A7180] border border-white/10">
                  <span>Rules Engine</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={onRefreshAI}
          disabled={isLoading}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xs bg-white/5 hover:bg-white/15 border border-white/10 text-[10px] font-mono uppercase tracking-widest text-[#E0E2E6] hover:text-white transition-all active:scale-95 disabled:opacity-50"
          title="Re-analyze weather with Gemini AI"
        >
          <RefreshCw className={`w-3 h-3 ${isLoading ? "animate-spin text-white" : ""}`} />
          <span>Re-Analyze</span>
        </button>
      </div>

      {/* Editorial Pull-Quote Block */}
      <div className="bg-white/5 p-6 rounded-xs border-l-2 border-white/20 space-y-2">
        <h4 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6A7180] font-mono">
          Executive Summary
        </h4>
        <p className="text-sm sm:text-base leading-relaxed font-light italic font-serif text-[#C4C7D0]">
          "{recommendation.summary}"
        </p>
      </div>

      {/* Grid: Feasibility Index & Outfit Advisor */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 font-mono text-xs">
        {/* Feasibility Score */}
        <div className="md:col-span-5 p-4 rounded-xs bg-white/[0.02] border border-white/10 space-y-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <span className="text-[10px] uppercase tracking-widest text-[#6A7180]">Outdoor Index</span>
            <span className="text-xs font-bold text-white">
              {score}/10 {score >= 8 ? "Excellent" : score >= 5 ? "Moderate" : "Caution"}
            </span>
          </div>

          <div className="w-full bg-white/10 h-1.5 rounded-none overflow-hidden">
            <div className="bg-white h-full transition-all duration-500" style={{ width: `${score * 10}%` }} />
          </div>

          <p className="text-[11px] text-[#6A7180] leading-relaxed">
            {score >= 8
              ? "Optimal atmospheric stability for outdoors and open-air transit."
              : score >= 5
              ? "Fair conditions. Keep weather gear handy if clouds develop."
              : "Precipitation or wind risk present. Indoor tasks recommended."}
          </p>
        </div>

        {/* Outfit Advice */}
        <div className="md:col-span-7 p-4 rounded-xs bg-white/[0.02] border border-white/10 space-y-3">
          <div className="flex items-center space-x-2 text-[10px] uppercase tracking-widest text-[#6A7180] border-b border-white/5 pb-2">
            <Shirt className="w-3.5 h-3.5 text-slate-300" />
            <span>Wardrobe Recommendation</span>
          </div>

          <p className="text-xs font-serif italic text-[#C4C7D0] leading-relaxed">
            "{recommendation.clothingAdvice}"
          </p>
        </div>
      </div>

      {/* Action Items List */}
      <div className="space-y-3 font-mono">
        <h4 className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#6A7180]">
          Planning Directives
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {recommendation.recommendations.map((item, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xs bg-white/[0.02] border border-white/10 text-xs text-[#E0E2E6] flex items-start space-x-2.5"
            >
              <span className="text-[#6A7180] font-bold">•</span>
              <span className="leading-relaxed">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Atmospheric Alerts Banner */}
      {recommendation.healthAlerts && recommendation.healthAlerts.length > 0 && (
        <div className="p-4 rounded-xs bg-amber-950/20 border border-amber-500/30 text-amber-200 space-y-2 font-mono text-xs">
          <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-wider text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Atmospheric Notice</span>
          </div>
          <ul className="list-disc list-inside text-[11px] space-y-1 text-amber-200/90">
            {recommendation.healthAlerts.map((alert, i) => (
              <li key={i}>{alert}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
