'use client';

import { useEffect, useState } from 'react';
import SetupModal from '@/components/SetupModal';
import CycleRing from '@/components/CycleRing';
import Calendar from '@/components/Calendar';
import LogForm from '@/components/LogForm';
import InsightCard from '@/components/InsightCard';
import RecentLogs from '@/components/RecentLogs';

// Helper types matching backend response expectations
interface Log {
  id: number;
  date: string;
  mood: string;
  symptoms: string;
  flow: string;
  notes: string;
  cycle_day: number;
}

interface DashboardData {
  user_name: string;
  cycle_day: number;
  cycle_length: number;
  current_phase: string;
  next_period_date: string;
  ovulation_date: string;
  recent_logs: Log[];
}

export default function Dashboard() {
  const [showSetup, setShowSetup] = useState(false);
  const [data, setData] = useState<DashboardData | null>(null);
  const [allLogs, setAllLogs] = useState<Log[]>([]);
  const [insight, setInsight] = useState('');
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const [todayLogSubmitted, setTodayLogSubmitted] = useState(false);

  // Check setup status
  useEffect(() => {
    const isSetup = localStorage.getItem('lume_setup_complete');
    if (!isSetup) {
      setShowSetup(true);
    } else {
      fetchDashboardData();
    }
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [dashRes, logsRes] = await Promise.all([
        fetch('http://localhost:8000/dashboard'),
        fetch('http://localhost:8000/logs/all')
      ]);

      if (dashRes.ok) {
        const dashData = await dashRes.json();
        if (dashData && dashData.user_name) {
          setData(dashData);
        } else {
          // If response is OK but data is empty/invalid, force setup
          localStorage.removeItem('lume_setup_complete');
          setShowSetup(true);
        }
      } else if (dashRes.status >= 400) {
        // If any error occurs (4xx or 5xx), it's likely the DB is missing or broken.
        // Force setup to re-initialize.
        localStorage.removeItem('lume_setup_complete');
        setShowSetup(true);
      }

      if (logsRes.ok) {
        const logsData = await logsRes.json();
        // Sort logs matching RecentLogs expectation (newest first)
        logsData.sort((a: Log, b: Log) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setAllLogs(logsData);

        // Check if today has a log to potentially show insight/hide stuff
        const today = new Date().toISOString().split('T')[0];
        const hasLogToday = logsData.some((l: Log) => l.date === today);
        setTodayLogSubmitted(hasLogToday);
      }
    } catch (e) {
      console.error("Dashboard fetch error:", e);
      // If we can't даже reach the server OR it crashes, show setup as fallback
      localStorage.removeItem('lume_setup_complete');
      setShowSetup(true);
    }
  };

  const handleSetupComplete = () => {
    setShowSetup(false);
    fetchDashboardData();
  };

  const handleLogSubmit = async (logData: any) => {
    try {
      // 1. Post log
      const res = await fetch('http://localhost:8000/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(logData)
      });

      if (!res.ok) throw new Error("Log failed");

      setTodayLogSubmitted(true);
      fetchDashboardData();

    } catch (e) {
      console.error(e);
      alert('Something went wrong logging your data.');
    }
  };

  const handleGenerateInsight = async (logData: any) => {
    try {
      setIsInsightLoading(true);
      setInsight('');

      const insightPayload = {
        mood: logData.mood,
        symptoms: logData.symptoms,
        notes: logData.notes,
        cycle_day: data?.cycle_day || 1,
        phase: data?.current_phase || 'Follicular'
      };

      const res = await fetch('http://localhost:8000/insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(insightPayload)
      });

      if (res.ok) {
        const insightData = await res.json();
        setInsight(insightData.insight || "Could not generate insight.");
      } else {
        setInsight("Error generating insight.");
      }
    } catch (e) {
      console.error("Insight error", e);
      setInsight("Error generating insight.");
    } finally {
      setIsInsightLoading(false);
    }
  };

  // Phase Badge Color
  const getPhaseColor = (p?: string) => {
    const ph = (p || '').toLowerCase();
    if (ph.includes('menstrual')) return 'bg-rose-100 text-rose-600';
    if (ph.includes('follicular')) return 'bg-purple-100 text-purple-600';
    if (ph.includes('ovulation')) return 'bg-teal-100 text-teal-600';
    return 'bg-amber-100 text-amber-600';
  };

  return (
    <main className="min-h-screen bg-gray-50/50 p-4 md:p-8 font-sans pb-20">
      <SetupModal isOpen={showSetup} onComplete={handleSetupComplete} />

      {/* Header */}
      <header className="max-w-6xl mx-auto mb-8 flex justify-between items-end animate-slide-top">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Hi {data?.user_name || 'there'} <span className="inline-block animate-wave">👋</span>
          </h1>
          <div className="flex items-center gap-3 mt-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPhaseColor(data?.current_phase)}`}>
              {data?.current_phase || 'Loading...'}
            </span>
            <span className="text-gray-500 font-medium">Day {data?.cycle_day || 1} of your cycle</span>
          </div>
        </div>
        <div className="text-right hidden sm:block">
          <p className="text-gray-400 font-medium">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</p>
          <p className="text-xl font-semibold text-gray-700">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</p>
        </div>
      </header>

      {/* Grid - 2 Column Layout */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* --- Left Column (1/3) --- */}
        <div className="col-span-1 flex flex-col gap-6">

          {/* 1. Cycle Ring */}
          <div className="animate-enter">
            <CycleRing
              cycleDay={data?.cycle_day || 1}
              cycleLength={data?.cycle_length || 28}
              phase={data?.current_phase || 'Menstrual'}
              nextPeriod={data?.next_period_date}
              ovulationDate={data?.ovulation_date}
            />
          </div>

          {/* 2. Log Form (Right under circle card) */}
          <div className="animate-slide-right" style={{ animationDelay: '200ms' }}>
            <LogForm onSubmit={handleLogSubmit} onGenerateInsight={handleGenerateInsight} />
          </div>

        </div>


        {/* --- Right Column (2/3) --- */}
        <div className="col-span-1 md:col-span-2 flex flex-col gap-6">

          {/* 1. Calendar */}
          <div className="animate-enter" style={{ animationDelay: '150ms', opacity: 0, animationFillMode: 'forwards' }}>
            <Calendar
              logs={allLogs}
              ovulationDate={data?.ovulation_date}
              predictedPeriodStart={data?.next_period_date}
            />
          </div>

          {/* 2. Recent Logs */}
          <div className="animate-slide-right" style={{ animationDelay: '400ms' }}>
            <RecentLogs logs={allLogs} />
          </div>

          {/* 3. Insight Card (Moved here) */}
          <div className="animate-slide-right" style={{ animationDelay: '500ms' }}>
            <InsightCard
              insight={insight}
              isLoading={isInsightLoading}
              hasLog={todayLogSubmitted || isInsightLoading}
            />
          </div>

        </div>

      </div>
    </main>
  );
}
