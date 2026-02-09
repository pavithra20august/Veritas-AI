
import { GoogleGenAI, Type } from "@google/genai";
import { AgentResponse, ContextItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    draft: {
      type: Type.STRING,
      description: "The initial generated answer before critique.",
    },
    critique: {
      type: Type.STRING,
      description: "A self-critical assessment identifying potential hallucinations or missing context.",
    },
    finalAnswer: {
      type: Type.STRING,
      description: "The refined final answer after addressing the critique.",
    },
    confidence: {
      type: Type.NUMBER,
      description: "A value between 0 and 1 indicating how certain the agent is.",
    },
    evidence: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of specific references used from the context (e.g., 'Email #1', 'Log #4').",
    },
    reasoningChain: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Step-by-step logic used to reach the conclusion.",
    }
  },
  required: ["draft", "critique", "finalAnswer", "confidence", "evidence", "reasoningChain"],
};

export const queryAgent = async (
  query: string,
  context: ContextItem[]
): Promise<AgentResponse> => {
  const contextString = context
    .map((item) => `[${item.title}] (Type: ${item.type}):\n${item.content}`)
    .join('\n\n---\n\n');

  const systemInstruction = `
    You are an advanced Self-Correcting AI Agent called Veritas. 
    Your primary goal is to provide accurate information based ONLY on the provided context.
    
    CRITICAL WORKFLOW:
    1. DRAFT: Write a preliminary answer to the user's query.
    2. CRITIQUE: Analyze your own draft for potential hallucinations, logical leaps, or missing pieces of evidence from the context.
    3. REFINE: Rewrite the answer into a 'finalAnswer' that is robust and strictly evidence-based.
    4. CONFIDENCE: Assign a confidence score from 0.0 to 1.0. If context is missing, be honest and lower the score.
    5. EVIDENCE: Cite which specific context items (by title) you used.

    CONTEXT PROVIDED:
    ${contextString}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `User Query: ${query}`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.2, // Low temperature for higher factuality
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    return JSON.parse(text) as AgentResponse;
  } catch (error) {
    console.error("Agent Query Error:", error);
    throw error;
  }
};
