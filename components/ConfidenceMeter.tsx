
import React from 'react';

interface ConfidenceMeterProps {
  score: number;
}

const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({ score }) => {
  const percentage = Math.round(score * 100);
  
  let colorClass = "bg-red-500";
  if (score > 0.8) colorClass = "bg-green-500";
  else if (score > 0.5) colorClass = "bg-amber-500";

  return (
    <div className="flex flex-col gap-1 w-full">
      <div className="flex justify-between items-center text-xs font-medium text-slate-500">
        <span>Confidence Score</span>
        <span className={score > 0.8 ? 'text-green-600' : score > 0.5 ? 'text-amber-600' : 'text-red-600'}>
          {percentage}%
        </span>
      </div>
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
        <div 
          className={`h-full transition-all duration-1000 ease-out ${colorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

export default ConfidenceMeter;
