export type UserRole = 'employee' | 'manager' | 'hr' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  managerId: string | null;
  avatar: string;
}

export type LeaveTypeCode =
  | 'annual'
  | 'sick'
  | 'personal'
  | 'compensatory'
  | 'marriage'
  | 'maternity'
  | 'funeral';

export interface LeaveType {
  id: string;
  name: string;
  code: LeaveTypeCode;
  unit: 'day' | 'hour';
  annualQuota: number;
  carryOver: boolean;
  color: string;
}

export interface LeaveQuota {
  id: string;
  userId: string;
  leaveTypeId: string;
  year: number;
  total: number;
  used: number;
  frozen: number;
  remaining: number;
}

export type QuotaLogType = 'freeze' | 'deduct' | 'unfreeze' | 'reset' | 'adjust';

export interface QuotaLog {
  id: string;
  quotaId: string;
  applicationId: string | null;
  type: QuotaLogType;
  amount: number;
  remark: string;
  createdAt: string;
}

export type LeaveApplicationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface LeaveApplication {
  id: string;
  userId: string;
  applicantName: string;
  leaveTypeId: string;
  leaveTypeName: string;
  leaveTypeCode: LeaveTypeCode;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  actualDays: number;
  reason: string;
  status: LeaveApplicationStatus;
  createdAt: string;
  approvals: ApprovalRecord[];
}

export interface ApprovalRecord {
  id: string;
  applicationId: string;
  approverId: string;
  approverName: string;
  level: number;
  status: 'pending' | 'approved' | 'rejected';
  comment: string;
  approvedAt: string | null;
}

export type AttendanceStatus =
  | 'normal'
  | 'late'
  | 'early'
  | 'absent'
  | 'leave'
  | 'weekend'
  | 'holiday';

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  workHours: number;
  status: AttendanceStatus;
  exceptionId: string | null;
}

export type AttendanceExceptionType =
  | 'late'
  | 'early_leave'
  | 'absent'
  | 'miss_checkin'
  | 'miss_checkout';

export interface AttendanceException {
  id: string;
  userId: string;
  date: string;
  type: AttendanceExceptionType;
  minutes: number;
  relatedLeaveId: string | null;
  makeupRequestId: string | null;
  resolved: boolean;
  remark: string;
}

export interface MakeupRequest {
  id: string;
  userId: string;
  exceptionId: string;
  date: string;
  missedType: 'checkin' | 'checkout';
  actualTime: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approverId: string | null;
  approvedAt: string | null;
}

export interface Holiday {
  date: string;
  name: string;
  type: 'holiday' | 'workday';
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface LeaveStats {
  leaveTypeId: string;
  leaveTypeName: string;
  totalDays: number;
  count: number;
}

export interface AttendanceStats {
  totalWorkDays: number;
  normalDays: number;
  lateDays: number;
  earlyDays: number;
  absentDays: number;
  leaveDays: number;
  attendanceRate: number;
}
