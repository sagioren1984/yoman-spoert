
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiService } from '../services/apiService';
import { Class } from '../types';
import Spinner from '../components/Spinner';

const ClassesPage: React.FC = () => {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const userClasses = await apiService.getClasses();
        setClasses(userClasses);
      } catch (error) {
        console.error("Failed to fetch classes", error);
      } finally {
        setLoading(false);
      }
    };
    fetchClasses();
  }, []);

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">הכיתות שלי</h1>
        <Link to="/classes/new" className="bg-blue-600 text-white py-3 px-6 rounded-lg text-lg font-semibold hover:bg-blue-700 transition duration-300 min-h-[48px] flex items-center">
          כיתה חדשה
        </Link>
      </header>

      {loading ? (
        <div className="flex justify-center"><Spinner /></div>
      ) : classes.length > 0 ? (
        <div className="space-y-4">
          {classes.map(c => (
            <div key={c.id} className="bg-white p-5 rounded-lg shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div className="mb-4 sm:mb-0">
                <h2 className="text-2xl font-bold text-gray-800">{c.name}</h2>
                <p className="text-lg text-gray-600">שכבה {c.grade}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                 <button onClick={() => navigate(`/classes/${c.id}/lesson`)} className="bg-green-500 text-white py-3 px-5 rounded-lg text-lg font-semibold hover:bg-green-600 transition duration-300 min-h-[48px] w-full sm:w-auto">
                   התחל שיעור
                 </button>
                 <button disabled className="bg-gray-300 text-gray-600 py-3 px-5 rounded-lg text-lg font-semibold cursor-not-allowed min-h-[48px] w-full sm:w-auto">
                   תלמידים
                 </button>
                 <button disabled className="bg-gray-300 text-gray-600 py-3 px-5 rounded-lg text-lg font-semibold cursor-not-allowed min-h-[48px] w-full sm:w-auto">
                   ערוך
                 </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-8 rounded-lg shadow text-center text-gray-500">
          <h2 className="text-xl mb-4">עדיין לא הוספת כיתות.</h2>
          <p>לחץ על "כיתה חדשה" כדי להתחיל.</p>
        </div>
      )}
        <div className="mt-8">
            <Link to="/" className="text-lg text-blue-600 hover:underline">
                &larr; חזרה לדשבורד
            </Link>
        </div>
    </div>
  );
};

export default ClassesPage;
