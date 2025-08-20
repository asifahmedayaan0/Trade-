
import { GoogleGenAI, Type } from "@google/genai";
import { GEMINI_MODEL, SYSTEM_INSTRUCTION_MULTI_NEWS_CHECK } from '../constants';

let ai: GoogleGenAI | null = null;
export const API_KEY_NOT_SET_ERROR = "API key has not been initialized.";

export function initializeAi(apiKey: string): void {
    if (!apiKey) {
        ai = null;
        return;
    }
    ai = new GoogleGenAI({ apiKey });
}

interface AnalysisResult {
    analysis: string;
    sources: any[];
}

function handleApiError(error: unknown): never {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        if (error.message.includes('API key not valid')) {
            throw new Error('INVALID_API_KEY');
        }
        if (error.message.includes('429') || error.message.includes('RESOURCE_EXHAUSTED')) {
             throw new Error('QUOTA_EXCEEDED');
        }
    }
    throw new Error('API_ERROR');
}

async function makeApiCall(contents: string, systemInstruction: string): Promise<AnalysisResult> {
    if (!ai) throw new Error(API_KEY_NOT_SET_ERROR);

    try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: contents,
          config: {
            tools: [{googleSearch: {}}],
            systemInstruction: systemInstruction,
          }
        });
    
        const analysis = response.text;
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    
        return { analysis, sources };
      } catch (error) {
        handleApiError(error);
      }
}


export async function getTradingAnalysis(marketSituation: string, systemInstruction: string): Promise<AnalysisResult> {
  const contents = `Analyze the current market for: "${marketSituation}"`;
  return makeApiCall(contents, systemInstruction);
}

export async function getGlobalNewsSummary(systemInstruction: string): Promise<AnalysisResult> {
    const contents = "Summarize the latest global trading and financial news.";
    return makeApiCall(contents, systemInstruction);
}

export async function checkNewsForMultipleSymbols(symbols: string[]): Promise<{ [symbol: string]: boolean }> {
  if (!ai) throw new Error(API_KEY_NOT_SET_ERROR);
  
  try {
    const contents = `Market Symbol List: ${JSON.stringify(symbols)}`;

    const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: contents,
        config: {
            tools: [{googleSearch: {}}],
            systemInstruction: SYSTEM_INSTRUCTION_MULTI_NEWS_CHECK,
        }
    });

    let resultText = response.text.trim();
    const jsonMatch = resultText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e) {
        console.error("Failed to parse JSON from news check response:", e, "Raw text:", response.text);
      }
    }

    console.warn("Could not find or parse a valid JSON object in news check response. Raw text:", resultText);
    return symbols.reduce((acc, symbol) => {
        acc[symbol] = false;
        return acc;
    }, {} as { [symbol: string]: boolean });

  } catch (error) {
    handleApiError(error);
  }
}