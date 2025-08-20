
import React from 'react';
import { EXAMPLE_PROMPTS } from '../constants';
import { NewsIndicator } from './NewsIndicator';

interface ExamplePromptsProps {
  onExampleClick: (prompt: string) => void;
  isLoading: boolean;
  label: string;
  newsStatus: { [symbol: string]: boolean };
}

export const ExamplePrompts: React.FC<ExamplePromptsProps> = ({ onExampleClick, isLoading, label, newsStatus }) => {
  return (
    <div className="mt-4 text-center">
      <p className="text-sm text-gray-400 mb-2">{label}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {EXAMPLE_PROMPTS.map((prompt) => (
          <div key={prompt} className="relative">
            <button
              key={prompt}
              onClick={() => onExampleClick(prompt)}
              disabled={isLoading}
              className="px-3 py-1 bg-gray-700 text-gray-300 text-sm rounded-full hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {prompt}
            </button>
            <NewsIndicator symbol={prompt} hasNews={newsStatus[prompt] ?? false} />
          </div>
        ))}
      </div>
    </div>
  );
};