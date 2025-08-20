
interface AnalysisResult {
    analysis: string;
    sources: any[];
}

interface MarketAuxArticle {
    title: string;
    description: string;
    url: string;
    source: string;
}

function handleApiError(error: unknown): never {
    console.error("Error calling MarketAux API:", error);
    if (error instanceof Response && (error.status === 401 || error.status === 403)) {
        throw new Error('INVALID_MARKETAUX_KEY');
    }
    throw new Error('MARKETAUX_API_ERROR');
}

export async function getMarketAuxNews(apiKey: string): Promise<AnalysisResult> {
    const url = `https://api.marketaux.com/v1/news/all?countries=us,gb,jp,cn,de&filter_entities=true&limit=5&language=en&api_token=${apiKey}`;
    
    try {
        const response = await fetch(url);

        if (!response.ok) {
            handleApiError(response);
        }

        const data = await response.json();

        if (!data.data || data.data.length === 0) {
            return { analysis: "No recent news found from MarketAux.", sources: [] };
        }

        const analysis = data.data.map((article: MarketAuxArticle) => {
            return `**${article.title}**\n${article.description}`;
        }).join('\n\n');

        const sources = data.data.map((article: MarketAuxArticle) => ({
            web: {
                uri: article.url,
                title: `${article.title} (${article.source})`
            }
        }));

        return { analysis, sources };

    } catch (error) {
        if (error instanceof Error && (error.message === 'INVALID_MARKETAUX_KEY' || error.message === 'MARKETAUX_API_ERROR')) {
            throw error;
        }
        handleApiError(error);
    }
}