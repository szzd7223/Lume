'use client';

interface CycleRingProps {
    cycleDay: number;
    cycleLength: number;
    phase: string;
    nextPeriod?: string;
    ovulationDate?: string;
}

export default function CycleRing({ cycleDay, cycleLength, phase, nextPeriod, ovulationDate }: CycleRingProps) {
    // Calculate progress
    // Ensure we don't divide by zero and cap at 100% logic if desired, but cyclic rings usually go 0-100% of the circle.
    const progress = Math.min((cycleDay / cycleLength) * 100, 100);

    // Circle config
    const size = 220;
    const strokeWidth = 18;
    const center = size / 2;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    // Color logic
    let colorClass = 'text-purple-500';
    let pathColor = '#a855f7'; // purple-500 default

    const phaseLower = phase.toLowerCase();

    if (phaseLower.includes('menstrual')) {
        colorClass = 'text-rose-400';
        pathColor = '#fb7185';
    } else if (phaseLower.includes('follicular')) {
        colorClass = 'text-purple-400';
        pathColor = '#c084fc';
    } else if (phaseLower.includes('ovulation')) {
        colorClass = 'text-teal-400';
        pathColor = '#2dd4bf';
    } else if (phaseLower.includes('luteal')) {
        colorClass = 'text-amber-400'; // Using amber/mauve tone
        pathColor = '#fbbf24';
    }

    // Next dates formatting
    const formatDate = (dateStr?: string) => {
        if (!dateStr) return 'Unknown';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    return (
        <div className="relative flex flex-col items-center justify-center p-6 bg-white rounded-3xl shadow-sm border border-purple-50">
            <div className="relative" style={{ width: size, height: size }}>
                {/* Background Circle */}
                <svg className="h-full w-full -rotate-90 transform" viewBox={`0 0 ${size} ${size}`}>
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke="#f3f4f6" // gray-100
                        strokeWidth={strokeWidth}
                        className="stroke-gray-100"
                    />
                    {/* Progress Circle */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke={pathColor}
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                    />
                </svg>

                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-sm font-medium text-gray-400 uppercase tracking-wider">Day</span>
                    <span className={`text-5xl font-bold ${colorClass}`}>{cycleDay}</span>
                    <span className="text-sm font-medium text-gray-400">of {cycleLength}</span>
                </div>
            </div>

            <div className="mt-6 w-full text-center space-y-2">
                <div className="flex justify-between items-center px-4 py-2 bg-pink-50 rounded-xl">
                    <span className="text-xs font-medium text-gray-500">Next Period</span>
                    <span className="text-sm font-semibold text-rose-500">{formatDate(nextPeriod)}</span>
                </div>
                <div className="flex justify-between items-center px-4 py-2 bg-teal-50 rounded-xl">
                    <span className="text-xs font-medium text-gray-500">Ovulation</span>
                    <span className="text-sm font-semibold text-teal-600">{formatDate(ovulationDate)}</span>
                </div>
            </div>
        </div>
    );
}
