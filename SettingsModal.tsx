
import React, { useState, useEffect } from 'react';
import { initializeAi } from '../services/geminiService';

const GEMINI_API_KEY_STORAGE_KEY = 'tradeAnalystApiKey';
const MARKETAUX_API_KEY_STORAGE_KEY = 'marketAuxApiKey';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (keys: { gemini: string, marketAux: string }) => void;
  translations: any;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, translations }) => {
    const [geminiApiKey, setGeminiApiKey] = useState('');
    const [marketAuxApiKey, setMarketAuxApiKey] = useState('');

    useEffect(() => {
        if (isOpen) {
            const savedGeminiKey = localStorage.getItem(GEMINI_API_KEY_STORAGE_KEY) || '';
            const savedMarketAuxKey = localStorage.getItem(MARKETAUX_API_KEY_STORAGE_KEY) || '';
            setGeminiApiKey(savedGeminiKey);
            setMarketAuxApiKey(savedMarketAuxKey);
        }
    }, [isOpen]);

    const handleSave = () => {
        localStorage.setItem(GEMINI_API_KEY_STORAGE_KEY, geminiApiKey);
        localStorage.setItem(MARKETAUX_API_KEY_STORAGE_KEY, marketAuxApiKey);
        initializeAi(geminiApiKey); // Re-initialize Gemini service
        onSave({ gemini: geminiApiKey, marketAux: marketAuxApiKey });
        onClose();
    };

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4 animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div
                className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl shadow-blue-500/10 w-full max-w-lg p-6 sm:p-8"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">{translations.title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors" aria-label={translations.closeButton}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="space-y-6">
                    <div>
                        <label htmlFor="gemini-key" className="block text-sm font-medium text-gray-300 mb-2">{translations.geminiKeyLabel}</label>
                        <input
                            id="gemini-key"
                            type="password"
                            value={geminiApiKey}
                            onChange={(e) => setGeminiApiKey(e.target.value)}
                            placeholder={translations.geminiKeyPlaceholder}
                            className="w-full bg-gray-900 border border-gray-600 rounded-lg py-2 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                         <a href="https://ai.google.dev/gemini-api/docs/api-key" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline mt-1 inline-block">
                           {translations.geminiKeyDescription}
                        </a>
                    </div>

                    <div>
                        <label htmlFor="marketaux-key" className="block text-sm font-medium text-gray-300 mb-2">{translations.marketAuxKeyLabel}</label>
                        <input
                            id="marketaux-key"
                            type="password"
                            value={marketAuxApiKey}
                            onChange={(e) => setMarketAuxApiKey(e.target.value)}
                            placeholder={translations.marketAuxKeyPlaceholder}
                            className="w-full bg-gray-900 border border-gray-600 rounded-lg py-2 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                         <a href="https://www.marketaux.com/" target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline mt-1 inline-block">
                           {translations.marketAuxKeyDescription}
                        </a>
                    </div>
                </div>

                <div className="mt-8 flex justify-end gap-4">
                    <button onClick={onClose} className="px-5 py-2 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-500 transition-colors">
                        {translations.cancelButton}
                    </button>
                    <button onClick={handleSave} className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-500 transition-colors">
                        {translations.saveButton}
                    </button>
                </div>
            </div>
        </div>
    );
};