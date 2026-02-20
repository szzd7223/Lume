'use client';

import { useState } from 'react';

interface LogFormProps {
    onSubmit: (logData: any) => Promise<void>;
    onGenerateInsight: (logData: any) => Promise<void>;
}

const MOODS = ['Happy', 'Calm', 'Anxious', 'Sad', 'Irritable', 'Energetic', 'Tired'];
const SYMPTOMS = ['Cramps', 'Bloating', 'Headache', 'Fatigue', 'Acne', 'Backache', 'Nausea'];
const FLOWS = ['None', 'Light', 'Medium', 'Heavy'];

export default function LogForm({ onSubmit, onGenerateInsight }: LogFormProps) {
    const [mood, setMood] = useState('Happy');
    const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
    const [flow, setFlow] = useState('None');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const toggleSymptom = (symptom: string) => {
        if (selectedSymptoms.includes(symptom)) {
            setSelectedSymptoms(selectedSymptoms.filter((s) => s !== symptom));
        } else {
            setSelectedSymptoms([...selectedSymptoms, symptom]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        // Construct todays date YYYY-MM-DD
        const date = new Date().toISOString().split('T')[0];

        const logData = {
            user_id: 1, // Defaulting to 1 as per likely backend setup
            date,
            mood,
            symptoms: selectedSymptoms, // Pass as array of strings
            flow,
            notes,
        };

        await onSubmit(logData);
        setIsSubmitting(false);
        // Optional: Reset form or show success toast
    };

    return (
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-purple-50 h-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">How are you feeling?</h3>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Mood */}
                <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Mood</label>
                    <select
                        value={mood}
                        onChange={(e) => setMood(e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-gray-700 outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-300"
                    >
                        {MOODS.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                </div>

                {/* Symptoms */}
                <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Symptoms</label>
                    <div className="flex flex-wrap gap-2">
                        {SYMPTOMS.map(s => {
                            const isSelected = selectedSymptoms.includes(s);
                            return (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => toggleSymptom(s)}
                                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${isSelected
                                        ? 'bg-purple-100 text-purple-700 border-purple-200 border'
                                        : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-transparent'
                                        }`}
                                >
                                    {s}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Flow */}
                <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Flow</label>
                    <div className="flex gap-2">
                        {FLOWS.map((f) => {
                            const isSelected = flow === f;
                            // Color coding flow
                            let activeClass = 'bg-rose-100 text-rose-700 border-rose-200';
                            if (f === 'None') activeClass = 'bg-gray-100 text-gray-700 border-gray-200';

                            return (
                                <button
                                    key={f}
                                    type="button"
                                    onClick={() => setFlow(f)}
                                    className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-colors ${isSelected ? activeClass : 'bg-transparent border-gray-200 text-gray-400 hover:bg-gray-50'
                                        }`}
                                >
                                    {f}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Notes */}
                <div>
                    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Notes</label>
                    <textarea
                        rows={2}
                        className="w-full p-3 rounded-xl bg-gray-50 border border-gray-100 text-gray-700 text-sm outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-300 resize-none"
                        placeholder="Anything else?"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            const logData = {
                                date: new Date().toISOString().split('T')[0],
                                mood,
                                symptoms: selectedSymptoms,
                                flow,
                                notes,
                            };
                            onGenerateInsight(logData);
                        }}
                        disabled={isSubmitting}
                        className="w-full py-3 bg-indigo-100 text-indigo-700 font-semibold rounded-xl shadow-sm hover:bg-indigo-200 border border-indigo-200 transition-all disabled:opacity-50"
                    >
                        Generate Insight
                    </button>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 bg-purple-600 text-white font-semibold rounded-xl shadow-md hover:bg-purple-700 hover:shadow-lg transform active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                        {isSubmitting ? 'Logging...' : 'Log Day'}
                    </button>
                </div>
            </form>
        </div>
    );
}
