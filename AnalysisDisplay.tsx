
import React, { useState, useEffect, useRef } from 'react';
import { SpeakerIcon } from './icons/SpeakerIcon';
import { StopIcon } from './icons/StopIcon';

interface AnalysisDisplayProps {
  analysis: string;
  disclaimerText: string;
  headings: string[];
  language: 'en' | 'bn';
  listenText: string;
  stopText: string;
}

export const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, disclaimerText, headings, language, listenText, stopText }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Use a ref to control the speech loop synchronously, avoiding state update delays
  const isSpeakingRef = useRef(false);
  
  // Use refs for the speech queue to avoid them being stale in closures
  const speechChunksRef = useRef<string[]>([]);
  const currentSpeechIndexRef = useRef<number>(0);

  useEffect(() => {
    let voicesReady = false;
    const checkVoices = () => {
      if (voicesReady) return;
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setIsReady(true);
        voicesReady = true;
        // No need to listen anymore
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
          window.speechSynthesis.onvoiceschanged = null;
        }
      }
    };
    
    // Voices might be loaded asynchronously.
    checkVoices();
    if (!voicesReady && window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = checkVoices;
    }
    
    // Cleanup speech synthesis on component unmount
    return () => {
      isSpeakingRef.current = false;
      window.speechSynthesis.cancel();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
          window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  const handleToggleSpeech = () => {
    const synth = window.speechSynthesis;
    
    if (isSpeakingRef.current) {
      isSpeakingRef.current = false;
      synth.cancel();
      setIsSpeaking(false);
      return;
    }

    // Ensure any previous speech is stopped.
    synth.cancel();

    const mainContent = analysis.split(disclaimerText)[0].trim();
    
    const initialChunks = mainContent
      .split('\n')
      .map(line => line.replace(/\*+/g, '').replace(/^- /, ''))
      .filter(line => line.trim() !== '');

    // A safe character limit for utterances to prevent 'synthesis-failed'
    const MAX_CHUNK_LENGTH = 180;
    const finalChunks: string[] = [];
    initialChunks.forEach(chunk => {
        if (chunk.length > MAX_CHUNK_LENGTH) {
            // Split by sentence terminators but keep them. This regex is more robust.
            const sentences = chunk.match(/[^.!?]+[.!?]*\s*|[^.!?]+$/g) || [];
            finalChunks.push(...sentences.map(s => s.trim()).filter(Boolean));
        } else {
            finalChunks.push(chunk);
        }
    });

    if (finalChunks.length === 0) {
      return;
    }
    
    speechChunksRef.current = finalChunks;
    currentSpeechIndexRef.current = 0;
    
    const voices = synth.getVoices();
    const langPrefix = language;
    const fallbackLangCode = language === 'bn' ? 'bn-BD' : 'en-US';
    
    let selectedVoice: SpeechSynthesisVoice | undefined;
    const availableVoices = voices.filter(voice => voice.lang.startsWith(langPrefix));
    if (availableVoices.length > 0) {
        selectedVoice = availableVoices.find(voice => voice.name.toLowerCase().includes('google')) ||
                        availableVoices.find(voice => voice.default) ||
                        availableVoices[0];
    }
    
    const speakNextChunk = () => {
        if (!isSpeakingRef.current || currentSpeechIndexRef.current >= speechChunksRef.current.length) {
            isSpeakingRef.current = false;
            setIsSpeaking(false);
            return;
        }

        const chunk = speechChunksRef.current[currentSpeechIndexRef.current];
        const utterance = new SpeechSynthesisUtterance(chunk);

        if (selectedVoice) {
            utterance.voice = selectedVoice;
            utterance.lang = selectedVoice.lang;
        } else {
            utterance.lang = fallbackLangCode;
        }

        utterance.onend = () => {
            currentSpeechIndexRef.current++;
            speakNextChunk();
        };

        utterance.onerror = (event) => {
            if (event.error !== 'canceled' && event.error !== 'interrupted') {
                console.error("Speech synthesis error:", event.error, "on chunk:", `"${chunk}"`);
            }
            isSpeakingRef.current = false;
            setIsSpeaking(false);
        };

        synth.speak(utterance);
    };
    
    isSpeakingRef.current = true;
    setIsSpeaking(true);
    speakNextChunk();
  };

  let mainContent = analysis;
  let hasDisclaimer = false;

  if (analysis.includes(disclaimerText)) {
    const parts = analysis.split(disclaimerText);
    mainContent = parts[0].trim();
    hasDisclaimer = true;
  }

  const isHeading = (line: string): boolean => {
    const trimmedLine = line.trim().replace(/:\s*$/, '').replace(/\*\*/g, '');
    return headings.some(h => h.toLowerCase() === trimmedLine.toLowerCase());
  };

  const renderedContent = mainContent
    .split('\n')
    .filter(line => line.trim() !== '')
    .map((line, index) => {
      const cleanLine = line.replace(/\*+/g, '');
      if (isHeading(cleanLine)) {
        return (
          <h4 key={index} className="text-lg font-semibold text-blue-300 mt-5 mb-2 first:mt-0">
            {cleanLine}
          </h4>
        );
      }
      return (
        <p key={index} className="text-gray-300 font-mono leading-relaxed mb-2">
          {cleanLine.replace(/^- /, '')}
        </p>
      );
    });

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6 animate-fade-in">
       <div className="flex justify-end mb-3">
        <button
          onClick={handleToggleSpeech}
          disabled={!isReady}
          className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white text-sm font-semibold rounded-md hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all"
        >
          {isSpeaking ? (
            <>
              <StopIcon />
              <span>{stopText}</span>
            </>
          ) : (
            <>
              <SpeakerIcon />
              <span>{listenText}</span>
            </>
          )}
        </button>
      </div>

      <div>{renderedContent}</div>
      {hasDisclaimer && (
        <>
          <hr className="my-4 border-gray-600" />
          <p className="text-amber-400 text-sm italic">
            {disclaimerText}
          </p>
        </>
      )}
    </div>
  );
};