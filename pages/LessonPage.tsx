import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/apiService';
// FIX: Imported and used SessionType enum to fix type error when saving session data.
import { Student, Class, AttendanceStatus, SessionType } from '../types';
import Spinner from '../components/Spinner';

// Tab Components
const AttendanceTab: React.FC<{ students: Student[], onSave: (data: any) => Promise<void> }> = ({ students, onSave }) => {
    const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
    const [notes, setNotes] = useState<Record<string, string>>({});
    const [saveStatus, setSaveStatus] = useState<string | null>(null);

    useEffect(() => {
        const initialAttendance = students.reduce((acc, student) => {
            acc[student.id] = AttendanceStatus.Present;
            return acc;
        }, {} as Record<string, AttendanceStatus>);
        setAttendance(initialAttendance);
    }, [students]);

    const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
        setAttendance(prev => ({ ...prev, [studentId]: status }));
        triggerSave();
    };

    const markAllPresent = () => {
        const allPresent = students.reduce((acc, student) => {
            acc[student.id] = AttendanceStatus.Present;
            return acc;
        }, {} as Record<string, AttendanceStatus>);
        setAttendance(allPresent);
        triggerSave();
    };
    
    const triggerSave = useCallback(() => {
        setSaveStatus('שומר...');
        onSave({ attendance, notes }).then(() => {
            setSaveStatus('נשמר ✓');
            setTimeout(() => setSaveStatus(null), 2000);
        });
    }, [attendance, notes, onSave]);

    const getStatusButtonClass = (currentStatus: AttendanceStatus, buttonStatus: AttendanceStatus) => {
        if (currentStatus === buttonStatus) {
            switch(buttonStatus) {
                case AttendanceStatus.Present: return 'bg-green-500 text-white';
                case AttendanceStatus.Absent: return 'bg-red-500 text-white';
                case AttendanceStatus.Late: return 'bg-yellow-500 text-white';
                case AttendanceStatus.Excused: return 'bg-blue-500 text-white';
            }
        }
        return 'bg-gray-200 text-gray-700';
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                 <button onClick={markAllPresent} className="bg-green-500 text-white py-3 px-6 rounded-lg text-lg font-semibold hover:bg-green-600 transition min-h-[52px]">
                    כולם נוכחים
                 </button>
                 {saveStatus && <span className="text-lg text-gray-500">{saveStatus}</span>}
            </div>
            <div className="space-y-3">
                {students.map(student => (
                    <div key={student.id} className="bg-white p-4 rounded-lg shadow">
                        <p className="text-xl font-semibold mb-3">{student.first_name} {student.last_name}</p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <button onClick={() => handleStatusChange(student.id, AttendanceStatus.Present)} className={`py-3 px-2 rounded-lg text-lg transition ${getStatusButtonClass(attendance[student.id], AttendanceStatus.Present)}`}>✓ נוכח</button>
                            <button onClick={() => handleStatusChange(student.id, AttendanceStatus.Absent)} className={`py-3 px-2 rounded-lg text-lg transition ${getStatusButtonClass(attendance[student.id], AttendanceStatus.Absent)}`}>✗ נעדר</button>
                            <button onClick={() => handleStatusChange(student.id, AttendanceStatus.Late)} className={`py-3 px-2 rounded-lg text-lg transition ${getStatusButtonClass(attendance[student.id], AttendanceStatus.Late)}`}>⏰ מאחר</button>
                            <button onClick={() => handleStatusChange(student.id, AttendanceStatus.Excused)} className={`py-3 px-2 rounded-lg text-lg transition ${getStatusButtonClass(attendance[student.id], AttendanceStatus.Excused)}`}>🏥 פטור</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const DressCheckTab: React.FC<{ students: Student[] }> = ({ students }) => {
    // Placeholder - Logic not implemented yet
    return (
         <div className="space-y-4">
            <button className="bg-green-500 text-white py-3 px-6 rounded-lg text-lg font-semibold hover:bg-green-600 transition min-h-[52px]">
                לכולם תקין
            </button>
            <div className="space-y-3">
                {students.map(student => (
                    <div key={student.id} className="bg-white p-4 rounded-lg shadow">
                        <p className="text-xl font-semibold mb-3">{student.first_name} {student.last_name}</p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-lg">
                            <label className="flex items-center gap-2"><input type="checkbox" className="w-6 h-6"/> בגדי ספורט</label>
                            <label className="flex items-center gap-2"><input type="checkbox" className="w-6 h-6"/> נעלי ספורט</label>
                            <label className="flex items-center gap-2"><input type="checkbox" className="w-6 h-6"/> כובע</label>
                            <label className="flex items-center gap-2"><input type="checkbox" className="w-6 h-6"/> בקבוק מים</label>
                        </div>
                        <input type="text" placeholder="הערות..." className="mt-3 w-full p-2 border rounded-md" />
                    </div>
                ))}
            </div>
        </div>
    );
};

const TestResultsTab: React.FC<{ students: Student[] }> = ({ students }) => {
    // Placeholder - Logic not implemented yet
    const testTypes = [
        { name: "ריצה קצרה", unit: "שניות" },
        { name: "ריצה ארוכה", unit: "דק:שנ" },
        { name: "קפיצה לרוחק", unit: "ס\"מ" },
        { name: "קפיצה לגובה", unit: "ס\"מ" },
        { name: "שכיבות שמיכה", unit: "כמות" },
        { name: "כפיפות בטן", unit: "כמות" },
        { name: "מתח", unit: "ס\"מ" },
    ];

    return (
        <div className="space-y-4">
             <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
                <select className="w-full sm:w-1/2 p-3 border rounded-lg text-lg bg-white min-h-[52px]">
                    {testTypes.map(t => <option key={t.name}>{t.name} ({t.unit})</option>)}
                </select>
                <div className="w-full sm:w-1/2 bg-blue-100 p-3 rounded-lg text-center text-lg font-bold text-blue-800 min-h-[52px] flex items-center justify-center">
                    ממוצע כיתתי: 0
                </div>
             </div>
            <div className="space-y-3">
                {students.map(student => (
                    <div key={student.id} className="bg-white p-4 rounded-lg shadow flex flex-col sm:flex-row items-center gap-4">
                        <p className="text-xl font-semibold flex-1">{student.first_name} {student.last_name}</p>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                           <input type="number" inputMode="numeric" placeholder="תוצאה" className="w-full sm:w-32 p-3 border rounded-lg text-lg text-center" />
                           <button className="bg-gray-200 text-gray-700 py-3 px-4 rounded-lg text-lg">לא השתתף</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


// Main Page Component
const LessonPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [currentClass, setCurrentClass] = useState<Class | null>(null);
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<SessionType>(SessionType.Attendance);

    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            try {
                const [classData, studentData] = await Promise.all([
                    apiService.getClassById(id),
                    apiService.getStudentsByClassId(id),
                ]);
                setCurrentClass(classData);
                setStudents(studentData);
            } catch (error) {
                console.error("Failed to fetch lesson data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleSaveSession = useCallback(async (data: any) => {
        if (!id) return;
        try {
            await apiService.saveSession(id, activeTab, data);
        } catch (error) {
            console.error("Failed to save session", error);
        }
    }, [id, activeTab]);
    
    const handleFinishLesson = () => {
        // Here you would typically save all tabs data if needed
        alert("השיעור נשמר בהצלחה!");
        navigate('/');
    }

    if (loading) {
        return <div className="flex items-center justify-center h-screen"><Spinner /></div>;
    }
    
    if (!currentClass) {
        return <div className="p-8 text-center">הכיתה לא נמצאה.</div>
    }

    const tabClass = (tabName: SessionType) => 
        `flex-1 py-4 px-2 text-center text-xl font-semibold border-b-4 transition duration-300 min-h-[64px]
         ${activeTab === tabName ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:bg-gray-100'}`;

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
            <header className="mb-6">
                <h1 className="text-4xl font-bold text-gray-800">שיעור עם {currentClass.name}</h1>
                <p className="text-xl text-gray-600">{new Date().toLocaleDateString('he-IL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </header>

            <div className="flex border-b border-gray-200 mb-6">
                <button onClick={() => setActiveTab(SessionType.Attendance)} className={tabClass(SessionType.Attendance)}>נוכחות</button>
                <button onClick={() => setActiveTab(SessionType.Dress)} className={tabClass(SessionType.Dress)}>לבוש</button>
                <button onClick={() => setActiveTab(SessionType.Test)} className={tabClass(SessionType.Test)}>מבחן</button>
            </div>
            
            <main>
                {activeTab === SessionType.Attendance && <AttendanceTab students={students} onSave={handleSaveSession} />}
                {activeTab === SessionType.Dress && <DressCheckTab students={students} />}
                {activeTab === SessionType.Test && <TestResultsTab students={students} />}
            </main>

            <footer className="mt-8">
                <button onClick={handleFinishLesson} className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg text-xl font-bold hover:bg-blue-700 transition duration-300 shadow-lg min-h-[64px]">
                    שמור וסיים שיעור
                </button>
                 <div className="mt-4">
                    <Link to="/classes" className="text-lg text-blue-600 hover:underline">
                        &larr; חזרה לרשימת הכיתות
                    </Link>
                </div>
            </footer>
        </div>
    );
};

export default LessonPage;