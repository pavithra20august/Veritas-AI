
export interface ContextItem {
  id: string;
  title: string;
  content: string;
  type: 'email' | 'log' | 'document' | 'note';
}

export interface AgentResponse {
  draft: string;
  critique: string;
  finalAnswer: string;
  confidence: number;
  evidence: string[];
  reasoningChain: string[];
}

export enum AgentStatus {
  IDLE = 'IDLE',
  DRAFTING = 'DRAFTING',
  CRITIQUING = 'CRITIQUING',
  REFINING = 'REFINING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
