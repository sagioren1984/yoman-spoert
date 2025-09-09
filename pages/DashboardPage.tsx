
import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { apiService } from '../services/apiService';
import { RecentSession } from '../types';
import { Link, useNavigate } from 'react-router-dom';
import Spinner from '../components/Spinner';

const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecentSessions = async () => {
      try {
        const sessions = await apiService.getRecentSessions();
        setRecentSessions(sessions);
      } catch (error) {
        console.error("Failed to fetch recent sessions", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentSessions();
  }, []);
  
  const getSessionTypeInHebrew = (type: string) => {
    switch(type) {
      case 'attendance': return 'נוכחות';
      case 'dress': return 'תלבושת';
      case 'test': return 'מבחן';
      default: return 'לא ידוע';
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          שלום {user?.firstName}
        </h1>
        <button onClick={() => { logout(); navigate('/login'); }} className="text-lg text-red-600 hover:text-red-800 transition">
          התנתק
        </button>
      </header>
      
      <main className="space-y-8">
        <section>
             <Link to="/classes">
                 <button className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg text-xl font-bold hover:bg-blue-700 transition duration-300 shadow-lg min-h-[64px]">
                     התחל שיעור חדש
                 </button>
             </Link>
        </section>

        <nav className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Link to="/classes" className="bg-white p-4 rounded-lg shadow hover:shadow-md transition text-center min-h-[64px] flex items-center justify-center text-lg font-semibold">
                הכיתות שלי
            </Link>
             <Link to="/classes/new" className="bg-white p-4 rounded-lg shadow hover:shadow-md transition text-center min-h-[64px] flex items-center justify-center text-lg font-semibold">
                הוסף כיתה
            </Link>
            <button disabled className="bg-gray-200 text-gray-500 cursor-not-allowed p-4 rounded-lg shadow text-center min-h-[64px] flex items-center justify-center text-lg font-semibold">
                דוחות (בקרוב)
            </button>
        </nav>
        
        <section>
          <h2 className="text-2xl font-semibold mb-4 text-gray-700">השיעורים האחרונים</h2>
          {loading ? (
            <div className="flex justify-center"><Spinner /></div>
          ) : recentSessions.length > 0 ? (
            <div className="space-y-3">
              {recentSessions.map(session => (
                <div key={session.id} className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
                  <div>
                    <p className="font-bold text-lg">{session.className}</p>
                    <p className="text-gray-600">{new Date(session.date).toLocaleDateString('he-IL')}</p>
                  </div>
                  <span className="text-lg font-medium text-blue-600">{getSessionTypeInHebrew(session.type)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg shadow text-center text-gray-500">
              <p>עדיין לא נרשמו שיעורים.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default DashboardPage;
