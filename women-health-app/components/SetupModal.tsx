'use client';

import { useState } from 'react';

interface SetupModalProps {
    isOpen: boolean;
    onComplete: () => void;
}

export default function SetupModal({ isOpen, onComplete }: SetupModalProps) {
    const [name, setName] = useState('');
    const [lastPeriodDate, setLastPeriodDate] = useState('');
    const [cycleLength, setCycleLength] = useState(28);
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:8000/setup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_name: name,
                    last_period_date: lastPeriodDate,
                    cycle_length: cycleLength,
                }),
            });

            if (response.ok) {
                localStorage.setItem('lume_setup_complete', 'true');
                onComplete();
            } else {
                console.error('Setup failed');
            }
        } catch (error) {
            console.error('Error during setup:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm transition-opacity duration-300">
            <div className="w-full max-w-md scale-100 transform rounded-2xl bg-white p-8 shadow-2xl transition-all duration-300">
                <h2 className="mb-2 text-center text-2xl font-semibold text-purple-900">Welcome to Lume ✨</h2>
                <p className="mb-6 text-center text-gray-500">Let's get to know you better to personalize your cycle tracking.</p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">What should we call you?</label>
                        <input
                            type="text"
                            required
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-800 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
                            placeholder="Your Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">When did your last period start?</label>
                        <input
                            type="date"
                            required
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-800 outline-none focus:border-purple-300 focus:ring-2 focus:ring-purple-100"
                            value={lastPeriodDate}
                            onChange={(e) => setLastPeriodDate(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">Average Cycle Length (Days)</label>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min="21"
                                max="35"
                                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-purple-500"
                                value={cycleLength}
                                onChange={(e) => setCycleLength(Number(e.target.value))}
                            />
                            <span className="min-w-[3rem] text-center text-lg font-medium text-purple-600">{cycleLength}</span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="mt-4 w-full rounded-xl bg-linear-to-r from-purple-500 to-pink-500 py-3 font-semibold text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70"
                    >
                        {isLoading ? 'Setting up...' : 'Get Started'}
                    </button>
                </form>
            </div>
        </div>
    );
}
