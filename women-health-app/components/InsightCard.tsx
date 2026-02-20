'use client';

interface InsightCardProps {
    insight: string;
    isLoading: boolean;
    hasLog: boolean;
}

export default function InsightCard({ insight, isLoading, hasLog }: InsightCardProps) {
    return (
        <div className="relative overflow-hidden bg-linear-to-br from-indigo-50 to-purple-50 p-6 rounded-3xl shadow-sm border border-purple-100 flex flex-col justify-center min-h-[160px]">
            <div className="flex items-center gap-2 mb-3 text-purple-700">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span className="font-semibold tracking-wide uppercase text-xs">Daily Insight</span>
            </div>

            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-4 animate-in fade-in">
                    <div className="text-purple-400 font-medium mb-2 animate-pulse">Consulting AI...</div>
                    <div className="flex space-x-2">
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                </div>
            ) : (
                <div className="text-gray-700 leading-relaxed text-sm md:text-base transition-opacity duration-500 ease-in-out opacity-100">
                    {hasLog ? (
                        insight || "Your personalized insight will appear here shortly."
                    ) : (
                        <span className="text-gray-500 italic">"Log how you're feeling today to receive personalized health insights."</span>
                    )}
                </div>
            )}

            {/* Decorative gradient blob */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-pink-200 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-pulse-soft"></div>
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-purple-200 rounded-full mix-blend-multiply filter blur-2xl opacity-30 animate-pulse-soft" style={{ animationDelay: '1s' }}></div>
        </div>
    );
}
