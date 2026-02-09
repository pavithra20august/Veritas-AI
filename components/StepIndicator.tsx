
import React from 'react';
import { AgentStatus } from '../types';

interface StepIndicatorProps {
  status: AgentStatus;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ status }) => {
  const steps = [
    { key: AgentStatus.DRAFTING, label: 'Drafting Answer' },
    { key: AgentStatus.CRITIQUING, label: 'Self-Critique' },
    { key: AgentStatus.REFINING, label: 'Refining Output' },
  ];

  const getStepStatus = (stepKey: AgentStatus) => {
    if (status === AgentStatus.COMPLETED) return 'complete';
    if (status === stepKey) return 'active';
    
    const stepOrder = [AgentStatus.DRAFTING, AgentStatus.CRITIQUING, AgentStatus.REFINING];
    if (stepOrder.indexOf(status) > stepOrder.indexOf(stepKey)) return 'complete';
    
    return 'pending';
  };

  return (
    <div className="flex items-center gap-4 py-3">
      {steps.map((step, idx) => {
        const stepStatus = getStepStatus(step.key);
        return (
          <React.Fragment key={step.key}>
            <div className="flex flex-col items-center gap-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 ${
                stepStatus === 'complete' ? 'bg-indigo-600 text-white' :
                stepStatus === 'active' ? 'bg-indigo-100 text-indigo-600 border-2 border-indigo-600 pulse-soft' :
                'bg-slate-100 text-slate-400'
              }`}>
                {stepStatus === 'complete' ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                ) : (
                  <span className="text-xs font-bold">{idx + 1}</span>
                )}
              </div>
              <span className={`text-[10px] font-medium uppercase tracking-wider ${
                stepStatus === 'active' ? 'text-indigo-600' : 'text-slate-400'
              }`}>
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className={`h-0.5 w-12 rounded-full mb-4 ${
                stepStatus === 'complete' ? 'bg-indigo-600' : 'bg-slate-100'
              }`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default StepIndicator;
