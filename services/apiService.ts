import { User, Class, Student, RecentSession, Session, SessionType, AttendanceStatus, AttendanceRecord, DressCheckRecord, TestResultRecord } from '../types';

// Simple UUID generator
const generateId = () => crypto.randomUUID ? crypto.randomUUID() : (Math.random().toString(36).substring(2) + Date.now().toString(36));

const MOCK_USER: User = {
    id: 'user_1',
    email: 'teacher@example.com',
    firstName: 'ישראל',
    lastName: 'ישראלי',
};

const getFromStorage = <T>(key: string, defaultValue: T): T => {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error(`Error reading from localStorage key “${key}”:`, error);
        return defaultValue;
    }
};

const saveToStorage = <T>(key: string, value: T) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error(`Error writing to localStorage key “${key}”:`, error);
    }
};


class ApiService {
    private users: User[];
    private currentUser: User | null = null;
    private classes: Class[];
    private students: Student[];
    private sessions: Session[];
    private attendance: AttendanceRecord[];
    private dressChecks: DressCheckRecord[];
    private testResults: TestResultRecord[];

    constructor() {
        this.currentUser = getFromStorage<User | null>('currentUser', null);
        this.users = getFromStorage<User[]>('users', []);
        
        if (this.users.length === 0) {
            this.users.push(MOCK_USER);
            saveToStorage('users', this.users);
        }
        
        this.classes = getFromStorage<Class[]>('classes', []);
        this.students = getFromStorage<Student[]>('students', []);
        this.sessions = getFromStorage<Session[]>('sessions', []);
        this.attendance = getFromStorage<AttendanceRecord[]>('attendance', []);
        this.dressChecks = getFromStorage<DressCheckRecord[]>('dressChecks', []);
        this.testResults = getFromStorage<TestResultRecord[]>('testResults', []);

        if (this.classes.filter(c => c.user_id === MOCK_USER.id).length === 0) {
            this.seedInitialData();
        }
    }

    private seedInitialData() {
        const demoClass: Class = { id: generateId(), user_id: MOCK_USER.id, name: 'ד\'2', grade: 'ד' };
        this.classes.push(demoClass);

        const studentNames = [
            "יוסי כהן", "שרה לוי", "דניאל אברהם", "נועה ישראל", "איתי דוד", "מיכל רוזן", "עומר גולד", "טליה כץ", "אריאל שמיר", "רינת בן דוד",
            "לירון מזרחי", "שירי חדד", "אורן ביטון", "הילה פרץ", "רון אליהו", "יעל כהנא", "גיא לוין", "מאיה שחר", "בן אזולאי", "עדי מלכה",
            "נדב פרידמן", "זוהר שטיין", "תומר ברק", "שקד סגל", "איתמר גבאי"
        ];

        const demoStudents = studentNames.map(name => {
             const [firstName, lastName] = name.split(' ');
             return {
                 id: generateId(),
                 class_id: demoClass.id,
                 first_name: firstName,
                 last_name: lastName,
                 active: true
             };
        });
        this.students.push(...demoStudents);
        
        const demoSession: Session = {
            id: generateId(),
            class_id: demoClass.id,
            date: new Date(Date.now() - 86400000).toISOString(),
            type: SessionType.Attendance
        };
        this.sessions.push(demoSession);

        const demoAttendance: AttendanceRecord[] = demoStudents.slice(0, 23).map(s => ({
            id: generateId(),
            session_id: demoSession.id,
            student_id: s.id,
            status: AttendanceStatus.Present
        }));
        demoAttendance.push({ id: generateId(), session_id: demoSession.id, student_id: demoStudents[23].id, status: AttendanceStatus.Absent, notes: '' });
        demoAttendance.push({ id: generateId(), session_id: demoSession.id, student_id: demoStudents[24].id, status: AttendanceStatus.Late, notes: '' });
        this.attendance.push(...demoAttendance);


        saveToStorage('classes', this.classes);
        saveToStorage('students', this.students);
        saveToStorage('sessions', this.sessions);
        saveToStorage('attendance', this.attendance);
    }
    
    private delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

    async getCurrentUser(): Promise<User | null> {
        await this.delay(100);
        this.currentUser = getFromStorage<User | null>('currentUser', null);
        return this.currentUser;
    }

    async signInWithEmail(email: string, pass: string): Promise<User> {
        await this.delay(500);
        const user = this.users.find(u => u.email === email);
        if (user) {
            this.currentUser = user;
            saveToStorage('currentUser', user);
            return user;
        } else {
            throw new Error('אימייל או סיסמה שגויים');
        }
    }

    async signInWithGoogle(): Promise<User> {
        await this.delay(500);
        let user = this.users.find(u => u.email === MOCK_USER.email);
        if (!user) {
            user = MOCK_USER;
            this.users.push(user);
            saveToStorage('users', this.users);
        }
        this.currentUser = user;
        saveToStorage('currentUser', user);
        return user;
    }

    async signUp(firstName: string, lastName: string, email: string, pass: string): Promise<User> {
        await this.delay(500);
        if (this.users.find(u => u.email === email)) {
            throw new Error('האימייל כבר קיים במערכת');
        }
        const newUser: User = { id: generateId(), email, firstName, lastName };
        this.users.push(newUser);
        this.currentUser = newUser;
        saveToStorage('users', this.users);
        saveToStorage('currentUser', newUser);
        return newUser;
    }

    async signOut(): Promise<void> {
        await this.delay(100);
        this.currentUser = null;
        localStorage.removeItem('currentUser');
    }

    async getClasses(): Promise<Class[]> {
        await this.delay(300);
        if (!this.currentUser) return [];
        return this.classes.filter(c => c.user_id === this.currentUser!.id);
    }

    async getClassById(id: string): Promise<Class> {
        await this.delay(100);
        const cls = this.classes.find(c => c.id === id);
        if (!cls) throw new Error("Class not found");
        return cls;
    }

    async getStudentsByClassId(classId: string): Promise<Student[]> {
         await this.delay(200);
         return this.students.filter(s => s.class_id === classId);
    }

    async createClassWithStudents(classData: { name: string, grade: string }, studentData: { firstName: string, lastName: string }[]): Promise<void> {
        await this.delay(700);
        if (!this.currentUser) throw new Error("User not authenticated");
        
        const newClass: Class = {
            id: generateId(),
            user_id: this.currentUser.id,
            ...classData
        };
        this.classes.push(newClass);
        
        const newStudents: Student[] = studentData.map(s => ({
            id: generateId(),
            class_id: newClass.id,
            first_name: s.firstName,
            last_name: s.lastName,
            active: true,
        }));
        this.students.push(...newStudents);

        saveToStorage('classes', this.classes);
        saveToStorage('students', this.students);
    }

    async getRecentSessions(): Promise<RecentSession[]> {
        await this.delay(400);
        if (!this.currentUser) return [];
        
        const userClasses = this.classes.filter(c => c.user_id === this.currentUser!.id);
        const userClassIds = new Set(userClasses.map(c => c.id));
        
        const userSessions = this.sessions
            .filter(s => userClassIds.has(s.class_id))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 5);

        return userSessions.map(s => ({
            ...s,
            className: this.classes.find(c => c.id === s.class_id)?.name || 'לא ידוע'
        }));
    }

    async saveSession(classId: string, type: SessionType, data: any): Promise<void> {
        await this.delay(200);
        let session = this.sessions.find(s => s.class_id === classId && s.date.startsWith(new Date().toISOString().split('T')[0]) && s.type === type);
        
        if (!session) {
            session = {
                id: generateId(),
                class_id: classId,
                date: new Date().toISOString(),
                type
            };
            this.sessions.push(session);
        }
        
        if (type === SessionType.Attendance) {
            this.attendance = this.attendance.filter(a => a.session_id !== session!.id);
            const newAttendance: AttendanceRecord[] = Object.entries(data.attendance).map(([studentId, status]) => ({
                id: generateId(),
                session_id: session!.id,
                student_id: studentId,
                status: status as AttendanceStatus,
                notes: data.notes[studentId] || ''
            }));
            this.attendance.push(...newAttendance);
            saveToStorage('attendance', this.attendance);
        }

        saveToStorage('sessions', this.sessions);
    }
}

export const apiService = new ApiService();
