
import React from 'react';

interface SourcesDisplayProps {
  sources: any[];
  title: string;
}

export const SourcesDisplay: React.FC<SourcesDisplayProps> = ({ sources, title }) => {
  const validSources = sources.filter(source => source.web && source.web.uri && source.web.title);

  if (validSources.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 bg-gray-800/50 border border-gray-700 rounded-xl p-4 animate-fade-in">
      <h3 className="text-sm font-semibold text-gray-400 mb-3">{title}</h3>
      <ul className="space-y-2">
        {validSources.map((source, index) => (
          <li key={index} className="flex items-start gap-2">
            <span className="text-blue-400 mt-1">&#8227;</span>
            <a
              href={source.web.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 hover:underline text-sm transition-colors"
            >
              {source.web.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};