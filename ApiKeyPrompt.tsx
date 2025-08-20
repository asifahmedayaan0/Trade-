import React, { useState } from 'react';
import { initializeAi } from '../services/geminiService';
import { SparklesIcon } from './icons/SparklesIcon';

interface ApiKeyPromptProps {
  onSuccess: () => void;
  translations: any;
}

const API_KEY_STORAGE_KEY = 'tradeAnalystApiKey';

export const ApiKeyPrompt: React.FC<ApiKeyPromptProps> = ({ onSuccess, translations }) => {
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) {
      setError(translations.error);
      return;
    }
    setError('');
    localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
    initializeAi(apiKey);
    onSuccess();
  };

  return (
    <div className="w-full max-w-md mx-auto text-center animate-fade-in">
        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl shadow-blue-500/10 p-6 sm:p-8">
            <div className="flex justify-center items-center gap-3 mb-4">
                <SparklesIcon />
                <h1 className="text-2xl font-bold text-white">{translations.title}</h1>
            </div>
            <h2 className="text-lg font-semibold text-gray-200 mb-2">{translations.header}</h2>
            <p className="text-gray-400 text-sm mb-6">{translations.description}</p>
            
            <form onSubmit={handleSave} className="space-y-4">
                <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={translations.placeholder}
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg py-3 px-4 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow duration-200"
                    aria-label={translations.placeholder}
                />
                {error && <p className="text-red-400 text-sm">{error}</p>}
                <button
                    type="submit"
                    className="w-full p-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                >
                    {translations.saveButton}
                </button>
            </form>

            <div className="mt-6">
                <a 
                    href="https://ai.google.dev/gemini-api/docs/api-key"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-400 hover:underline"
                >
                    {translations.getLink}
                </a>
            </div>
        </div>
    </div>
  );
};