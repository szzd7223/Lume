'use client';

interface Log {
    date: string;
    mood: string;
    symptoms: string; // comma separated
    flow: string;
    notes?: string;
    cycle_day?: number;
}

export default function RecentLogs({ logs }: { logs: Log[] }) {
    if (!logs || logs.length === 0) {
        return (
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-purple-50">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent History</h3>
                <p className="text-gray-400 text-sm italic">No logs yet. Start logging to see your history!</p>
            </div>
        )
    }

    const moodEmoji: Record<string, string> = {
        'Happy': '😊', 'Calm': '😌', 'Anxious': '😰',
        'Sad': '😢', 'Irritable': '😠', 'Energetic': '⚡', 'Tired': '😴'
    };

    const getFlowColor = (flow: string) => {
        switch (flow) {
            case 'Heavy': return 'bg-rose-500';
            case 'Medium': return 'bg-rose-400';
            case 'Light': return 'bg-pink-300';
            default: return 'bg-gray-200';
        }
    };

    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-purple-50">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent History</h3>
            <div className="space-y-4">
                {logs.slice(0, 5).map((log, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-gray-50/50 hover:bg-gray-100/50 transition-all border border-transparent hover:border-purple-100">
                        <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-3">
                                <div className={`w-1.5 h-8 rounded-full ${getFlowColor(log.flow)}`}></div>
                                <div>
                                    <div className="font-bold text-gray-800 text-sm">
                                        {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' })}
                                    </div>
                                    <div className="text-[10px] font-medium text-purple-400 uppercase tracking-wider">
                                        Cycle Day {log.cycle_day}
                                    </div>
                                </div>
                            </div>
                            <div className="text-2xl filter drop-shadow-sm" title={log.mood}>
                                {moodEmoji[log.mood] || '😐'}
                            </div>
                        </div>

                        <div className="ml-4.5 space-y-2">
                            {log.symptoms && (
                                <div className="flex flex-wrap gap-1.5">
                                    {log.symptoms.split(',').map((s, i) => (
                                        <span key={i} className="px-2 py-0.5 bg-white border border-gray-100 text-[10px] font-medium text-gray-500 rounded-full">
                                            {s}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {log.notes && (
                                <p className="text-xs text-gray-600 italic bg-white/50 p-2 rounded-xl border border-dashed border-gray-100">
                                    "{log.notes}"
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
