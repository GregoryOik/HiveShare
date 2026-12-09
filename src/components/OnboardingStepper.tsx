import React from 'react';
import { Check } from 'lucide-react';

interface Step {
  label: string;
  completed: boolean;
  active: boolean;
}

interface OnboardingStepperProps {
  steps: Step[];
}

export default function OnboardingStepper({ steps }: OnboardingStepperProps) {
  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="flex items-center justify-between relative">
        {/* Connecting line (background) */}
        <div className="absolute top-3.5 left-8 right-8 h-[1px] bg-[#2A1B0A]/15" />

        {/* Connecting line (progress fill) */}
        {(() => {
          const lastCompleted = steps.reduce((last, step, i) => (step.completed ? i : last), -1);
          const progressPercent =
            steps.length > 1 && lastCompleted >= 0 ? (lastCompleted / (steps.length - 1)) * 100 : 0;

          return (
            <div
              className="absolute top-3.5 left-8 h-[1px] bg-[#140E08] transition-all duration-500 ease-out origin-left"
              style={{
                width: `${progressPercent}%`,
                maxWidth: 'calc(100% - 4rem)',
              }}
            />
          );
        })()}

        {steps.map((step, i) => (
          <div key={i} className="flex flex-col items-center gap-2 relative z-10">
            <div
              className={`w-7 h-7 border flex items-center justify-center text-[11px] font-semibold transition-colors ${
                step.completed
                  ? 'bg-[#140E08] text-[#FAF7F0] border-[#140E08]'
                  : step.active
                  ? 'bg-white text-[#1F140A] border-[#140E08]'
                  : 'bg-hive-bg text-[#7D623C] border-[#2A1B0A]/20'
              }`}
            >
              {step.completed ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </div>
            <span
              className={`text-[9px] uppercase tracking-[0.18em] whitespace-nowrap transition-colors ${
                step.completed
                  ? 'text-[#1F140A] font-semibold'
                  : step.active
                  ? 'text-[#1F140A] font-semibold'
                  : 'text-[#7D623C]'
              }`}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
