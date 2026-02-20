'use client';

interface Log {
    date: string;
    flow: string;
    [key: string]: any;
}

interface CalendarProps {
    logs: Log[];
    ovulationDate?: string;
    predictedPeriodStart?: string; // Optional: prediction start date
}

export default function Calendar({ logs, ovulationDate, predictedPeriodStart }: CalendarProps) {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // Get days in month
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday

    // Generate calendar grid
    const days = [];
    for (let i = 0; i < firstDayOfMonth; i++) {
        days.push(null); // Empty slots
    }
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(new Date(currentYear, currentMonth, i));
    }

    // Formatting helpers
    const isToday = (date: Date) => {
        return date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    };

    const toYMD = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getLogForDate = (date: Date) => {
        const dateStr = toYMD(date);
        return logs.find((l) => l.date === dateStr);
    };

    const isOvulation = (date: Date) => {
        if (!ovulationDate) return false;
        return toYMD(date) === ovulationDate;
    }

    // Simplified prediction logic (just highlighting a week from the predicted start date)
    const isPredictedPeriod = (date: Date) => {
        if (!predictedPeriodStart) return false;
        const start = new Date(predictedPeriodStart);
        const end = new Date(start);
        end.setDate(start.getDate() + 5);
        return date >= start && date <= end;
    }

    return (
        <div className="h-full bg-white p-6 rounded-3xl shadow-sm border border-purple-50 flex flex-col">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 capitalize">
                {today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>

            <div className="grid grid-cols-7 gap-1 mb-2 text-center">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                    <div key={i} className="text-xs font-medium text-gray-400">{d}</div>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {days.map((date, idx) => {
                    if (!date) return <div key={idx} className="aspect-square"></div>;

                    const log = getLogForDate(date);
                    const hasFlow = log && log.flow && log.flow !== 'None';
                    const isOvu = isOvulation(date);
                    const isPred = isPredictedPeriod(date);
                    const isDayToday = isToday(date);

                    let bgClass = 'bg-transparent text-gray-700 hover:bg-gray-50';
                    if (hasFlow) bgClass = 'bg-rose-400 text-white shadow-sm';
                    else if (isOvu) bgClass = 'bg-teal-50 text-teal-700 ring-1 ring-teal-200';
                    else if (isPred) bgClass = 'bg-pink-50 text-pink-600 border border-pink-100 border-dashed';

                    // Today ring override or add-on
                    const todayRing = isDayToday ? 'ring-2 ring-purple-500 ring-offset-2' : '';

                    return (
                        <div key={idx} className="aspect-square flex items-center justify-center">
                            <div
                                className={`w-8 h-8 flex items-center justify-center rounded-full text-sm transition-colors ${bgClass} ${todayRing}`}
                            >
                                {date.getDate()}
                                {isOvu && !hasFlow && <div className="absolute w-1 h-1 bg-teal-500 rounded-full bottom-1"></div>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
