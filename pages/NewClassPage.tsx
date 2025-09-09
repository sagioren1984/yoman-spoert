
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/apiService';
import Spinner from '../components/Spinner';

interface ParsedStudent {
  firstName: string;
  lastName: string;
}

const placeholderText = `הדבק כאן את רשימת התלמידים, כל תלמיד בשורה חדשה.
לדוגמה:
יוסי כהן
שרה לוי
דניאל אברהם
נועה ישראל
איתי דוד
מיכל רוזן
עומר גולד
טליה כץ
אריאל שמיר
רינת בן דוד`;

const NewClassPage: React.FC = () => {
  const [className, setClassName] = useState('');
  const [grade, setGrade] = useState('א');
  const [studentList, setStudentList] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const parsedStudents = useMemo<ParsedStudent[]>(() => {
    return studentList
      .split('\n')
      .map(line => line.trim())
      .filter(line => line)
      .map(fullName => {
        if (fullName.includes(',')) {
          const [lastName, firstName] = fullName.split(',').map(s => s.trim());
          return { firstName: firstName || '', lastName: lastName || '' };
        }
        const parts = fullName.split(/\s+/);
        const firstName = parts.slice(0, -1).join(' ') || parts[0] || '';
        const lastName = parts.length > 1 ? parts[parts.length - 1] : '';
        return { firstName, lastName };
      })
      .filter(s => s.firstName || s.lastName);
  }, [studentList]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className || parsedStudents.length === 0) {
      setError('יש למלא שם כיתה ולהוסיף לפחות תלמיד אחד.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await apiService.createClassWithStudents(
        { name: className, grade },
        parsedStudents.map(s => ({ firstName: s.firstName, lastName: s.lastName }))
      );
      navigate('/classes');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">יצירת כיתה חדשה</h1>
        <p className="text-lg text-gray-600">הזן את פרטי הכיתה והדבק את רשימת התלמידים.</p>
      </header>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-6">
        {error && <p className="bg-red-100 text-red-700 p-3 rounded-md text-center">{error}</p>}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="className" className="block text-lg font-medium text-gray-700 mb-1">שם הכיתה</label>
            <input
              id="className"
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg"
              placeholder="לדוגמה: ג'1"
            />
          </div>
          <div>
            <label htmlFor="grade" className="block text-lg font-medium text-gray-700 mb-1">שכבה</label>
            <select
              id="grade"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg bg-white"
            >
              {['א', 'ב', 'ג', 'ד', 'ה', 'ו'].map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="studentList" className="block text-lg font-medium text-gray-700 mb-1">רשימת תלמידים</label>
          <textarea
            id="studentList"
            rows={12}
            value={studentList}
            onChange={(e) => setStudentList(e.target.value)}
            className="w-full p-4 border border-gray-300 rounded-lg text-lg font-mono"
            placeholder={placeholderText}
          ></textarea>
        </div>

        {parsedStudents.length > 0 && (
          <div>
            <h3 className="text-xl font-semibold mb-2">תצוגה מקדימה ({parsedStudents.length} תלמידים)</h3>
            <ul className="max-h-60 overflow-y-auto bg-gray-50 p-4 rounded-lg border border-gray-200 divide-y divide-gray-200">
              {parsedStudents.map((student, index) => (
                <li key={index} className="py-2 flex justify-between">
                  <span>{student.firstName} {student.lastName}</span>
                  <span className="text-gray-400">שורה {index + 1}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="flex justify-end gap-4 pt-4">
            <button
                type="button"
                onClick={() => navigate('/classes')}
                className="bg-gray-200 text-gray-800 py-3 px-8 rounded-lg text-lg font-semibold hover:bg-gray-300 transition duration-300 min-h-[52px]"
            >
                ביטול
            </button>
            <button
                type="submit"
                disabled={loading || !className || parsedStudents.length === 0}
                className="bg-blue-600 text-white py-3 px-8 rounded-lg text-lg font-semibold hover:bg-blue-700 transition duration-300 disabled:bg-blue-300 disabled:cursor-not-allowed min-h-[52px]"
            >
                {loading ? <Spinner /> : 'שמור כיתה ותלמידים'}
            </button>
        </div>
      </form>
    </div>
  );
};

export default NewClassPage;
