import React from 'react';

interface KnowledgeBaseProps {
  isOpen: boolean;
  onClose: () => void;
  translations: any;
}

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ isOpen, onClose, translations }) => {
    // Escape key handler
    React.useEffect(() => {
        if (isOpen) {
            const handleKeyDown = (event: KeyboardEvent) => {
                if (event.key === 'Escape') {
                    onClose();
                }
            };
            window.addEventListener('keydown', handleKeyDown);
            return () => window.removeEventListener('keydown', handleKeyDown);
        }
    }, [isOpen, onClose]);

    if (!isOpen) {
        return null;
    }

    const renderContent = (contentItem: any, index: number) => {
        // For backward compatibility with simple string array content
        if (typeof contentItem === 'string') {
            return <p key={index} className="text-gray-300 mt-2">{contentItem}</p>;
        }
    
        switch (contentItem.type) {
            case 'subheading':
                return <h4 key={index} className="text-lg font-semibold text-blue-200 mt-5 mb-2">{contentItem.text}</h4>;
    
            case 'paragraph':
                return <p key={index} className="text-gray-300 mb-1">{contentItem.text}</p>;
            
            case 'list':
                const linkRegex = /(https?:\/\/[^\s]+)/;
                return (
                    <ul key={index} className="list-disc list-inside space-y-1 my-2 text-gray-300 pl-2">
                        {contentItem.items.map((item: string, i: number) => {
                            // Don't split if no link is present
                            if (!linkRegex.test(item)) {
                                return <li key={i}>{item}</li>
                            }
    
                            const parts = item.split(linkRegex);
                            return (
                                <li key={i}>
                                    {parts.map((part, j) => {
                                        if (linkRegex.test(part)) {
                                            return <a key={j} href={part} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">{part}</a>;
                                        }
                                        // Handle the emoji to ensure it has a space after it.
                                        return <span key={j}>{part.replace(/^🔗/, '🔗 ')}</span>;
                                    })}
                                </li>
                            );
                        })}
                    </ul>
                );
            
            default:
                return null;
        }
    };

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4 animate-fade-in"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl shadow-blue-500/10 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">{translations.title}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors" aria-label={translations.closeButton}>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="space-y-8">
                    {translations.sections.map((section: any, index: number) => (
                        <div key={index}>
                            <h3 className="text-xl font-semibold text-blue-300 mb-3">{section.heading}</h3>
                            {section.isTable ? (
                                <div className="overflow-x-auto rounded-lg border border-gray-700">
                                    <table className="min-w-full divide-y divide-gray-600">
                                        <thead className="bg-gray-700/50">
                                            <tr>
                                                {section.headers.map((header: string, hIndex: number) => (
                                                    <th key={hIndex} scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                                        {header}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="bg-gray-800 divide-y divide-gray-700">
                                            {section.content.map((row: string[], rIndex: number) => (
                                                <tr key={rIndex} className="hover:bg-gray-700/50 transition-colors">
                                                    <td className="px-4 py-4 whitespace-nowrap text-sm font-mono text-gray-200">{row[0]}</td>
                                                    <td className="px-4 py-4 text-sm text-gray-300">
                                                        {(section.headers[1] === 'লিঙ্ক' || section.headers[1] === 'Link') && row[1].startsWith('http') ? 
                                                            <a href={row[1]} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">{row[1]}</a> 
                                                            : row[1]
                                                        }
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div>
                                    {section.content.map(renderContent)}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-8 text-right">
                    <button onClick={onClose} className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-500 transition-colors">
                        {translations.closeButton}
                    </button>
                </div>
            </div>
        </div>
    );
};