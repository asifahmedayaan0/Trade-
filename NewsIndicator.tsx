
import React from 'react';

interface NewsIndicatorProps {
  symbol: string;
  hasNews: boolean;
}

export const NewsIndicator: React.FC<NewsIndicatorProps> = ({ symbol, hasNews }) => {
  if (!hasNews) {
    return null;
  }

  return (
    <span className="absolute -top-1 -right-1 flex h-3 w-3" title={`Recent significant news detected for ${symbol}`}>
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
    </span>
  );
};