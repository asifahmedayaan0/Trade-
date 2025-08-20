import React from 'react';

// Renamed for clarity, as the icon visually represents a trading candle.
export const CandleIcon: React.FC = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className="h-4 w-4" 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke="currentColor" 
        strokeWidth={2}
    >
        {/* Central body of the candle */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M11 10h2v6h-2z" />
        {/* Wicks */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v4m0 6v2" />
    </svg>
);