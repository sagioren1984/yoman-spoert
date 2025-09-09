
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface Class {
  id: string;
  user_id: string;
  name: string;
  grade: string;
}

export interface Student {
  id: string;
  class_id: string;
  first_name: string;
  last_name: string;
  active: boolean;
}

export enum SessionType {
  Attendance = 'attendance',
  Dress = 'dress',
  Test = 'test',
}

export interface Session {
  id: string;
  class_id: string;
  date: string; // ISO string
  type: SessionType;
}

export enum AttendanceStatus {
  Present = 'present',
  Absent = 'absent',
  Late = 'late',
  Excused = 'excused',
}

export interface AttendanceRecord {
  id: string;
  session_id: string;
  student_id: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface DressCheckRecord {
  id: string;
  session_id: string;
  student_id: string;
  sportswear: boolean;
  shoes: boolean;
  hat: boolean;
  bottle: boolean;
  notes?: string;
}

export interface TestResultRecord {
  id: string;
  session_id: string;
  student_id: string;
  test_type: string;
  value: number | null; // null for "did not participate"
  unit: string;
  notes?: string;
}

export interface RecentSession extends Session {
    className: string;
}
