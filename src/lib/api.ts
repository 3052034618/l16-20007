import type {
  User,
  LeaveApplication,
  LeaveQuota,
  QuotaLog,
  AttendanceRecord,
  AttendanceException,
  MakeupRequest,
  LeaveStats,
  AttendanceStats,
  Holiday,
  LeaveType,
  LoginResponse,
} from '../../shared/types';
import { uid } from '../../shared/utils';

const BASE_URL = '/api';

interface RequestOptions extends RequestInit {
  params?: Record<string, unknown>;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, ...init } = options;
  let url = BASE_URL + path;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) searchParams.append(k, String(v));
    });
    url += '?' + searchParams.toString();
  }
  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(userId ? { 'x-user-id': userId } : {}),
    ...init.headers,
  };
  try {
    const res = await fetch(url, { ...init, headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as ApiResponse<T>;
    if (json && typeof json === 'object' && 'success' in json) {
      return (json.data ?? (json as unknown as T)) as T;
    }
    return json as unknown as T;
  } catch {
    return mockData(path, params, init.body) as T;
  }
}

function mockData(path: string, params?: Record<string, unknown>, body?: BodyInit | null): unknown {
  const now = new Date().toISOString();
  const today = new Date().toISOString().slice(0, 10);

  const mockUsers: User[] = [
    { id: 'u001', name: '张三', email: 'zhangsan@company.com', role: 'employee', department: '技术部', managerId: 'u003', avatar: '' },
    { id: 'u002', name: '李四', email: 'lisi@company.com', role: 'employee', department: '技术部', managerId: 'u003', avatar: '' },
    { id: 'u003', name: '王主管', email: 'wangmanager@company.com', role: 'manager', department: '技术部', managerId: 'u004', avatar: '' },
    { id: 'u006', name: '孙管理员', email: 'sunadmin@company.com', role: 'admin', department: '信息部', managerId: null, avatar: '' },
  ];

  const mockLeaveTypes: LeaveType[] = [
    { id: 'lt001', name: '年假', code: 'annual', unit: 'day', annualQuota: 10, carryOver: true, color: '#2e6398' },
    { id: 'lt002', name: '病假', code: 'sick', unit: 'day', annualQuota: 15, carryOver: false, color: '#10b981' },
    { id: 'lt003', name: '事假', code: 'personal', unit: 'day', annualQuota: 5, carryOver: false, color: '#f59e0b' },
    { id: 'lt004', name: '调休', code: 'compensatory', unit: 'day', annualQuota: 20, carryOver: true, color: '#3b82f6' },
  ];

  if (path === '/auth/login') {
    const data = body ? JSON.parse(body as string) : {};
    const user = mockUsers.find((u) => u.id === data.userId) || mockUsers[0];
    return { user, token: 'mock-token-' + uid() } as LoginResponse;
  }

  if (path === '/users/me') {
    return mockUsers[0];
  }

  if (path === '/users') {
    return mockUsers;
  }

  if (path === '/leave/types') {
    return mockLeaveTypes;
  }

  if (path.startsWith('/leave/quotas')) {
    return mockLeaveTypes.map((lt, i) => ({
      id: 'q' + i,
      userId: 'u1',
      leaveTypeId: lt.id,
      year: new Date().getFullYear(),
      total: lt.annualQuota,
      used: Math.floor(lt.annualQuota * 0.3),
      frozen: 1,
      remaining: lt.annualQuota - Math.floor(lt.annualQuota * 0.3) - 1,
    })) as LeaveQuota[];
  }

  if (path.startsWith('/leave/logs')) {
    return [
      { id: 'log1', quotaId: 'q1', applicationId: 'app1', type: 'freeze', amount: 1, remark: '申请请假冻结', createdAt: now },
      { id: 'log2', quotaId: 'q1', applicationId: null, type: 'reset', amount: 10, remark: '年度额度重置', createdAt: now },
      { id: 'log3', quotaId: 'q2', applicationId: 'app2', type: 'deduct', amount: 2, remark: '病假扣减', createdAt: now },
    ] as QuotaLog[];
  }

  if (path === '/leave/applications' && params?.userId) {
    return [
      {
        id: 'app1',
        userId: 'u1',
        applicantName: '张三',
        leaveTypeId: 'lt1',
        leaveTypeName: '年假',
        leaveTypeCode: 'annual',
        startDate: today,
        endDate: today,
        startTime: '09:00',
        endTime: '18:00',
        actualDays: 1,
        reason: '个人事务',
        status: 'pending',
        createdAt: now,
        approvals: [
          { id: 'ap1', applicationId: 'app1', approverId: 'u2', approverName: '李四', level: 1, status: 'pending', comment: '', approvedAt: null },
        ],
      },
      {
        id: 'app2',
        userId: 'u1',
        applicantName: '张三',
        leaveTypeId: 'lt2',
        leaveTypeName: '病假',
        leaveTypeCode: 'sick',
        startDate: '2026-06-10',
        endDate: '2026-06-11',
        startTime: '09:00',
        endTime: '18:00',
        actualDays: 2,
        reason: '身体不适',
        status: 'approved',
        createdAt: now,
        approvals: [
          { id: 'ap2', applicationId: 'app2', approverId: 'u2', approverName: '李四', level: 1, status: 'approved', comment: '注意休息', approvedAt: now },
        ],
      },
    ] as LeaveApplication[];
  }

  if (path === '/leave/applications') {
    return [
      {
        id: 'app3',
        userId: 'u2',
        applicantName: '李四',
        leaveTypeId: 'lt1',
        leaveTypeName: '年假',
        leaveTypeCode: 'annual',
        startDate: '2026-06-20',
        endDate: '2026-06-21',
        startTime: '09:00',
        endTime: '18:00',
        actualDays: 2,
        reason: '家庭出行',
        status: 'pending',
        createdAt: now,
        approvals: [
          { id: 'ap3', applicationId: 'app3', approverId: 'u1', approverName: '张三', level: 1, status: 'pending', comment: '', approvedAt: null },
        ],
      },
    ] as LeaveApplication[];
  }

  if (path.startsWith('/leave/applications/')) {
    const id = path.split('/').pop();
    return {
      id: id || 'app1',
      userId: 'u1',
      applicantName: '张三',
      leaveTypeId: 'lt1',
      leaveTypeName: '年假',
      leaveTypeCode: 'annual',
      startDate: today,
      endDate: today,
      startTime: '09:00',
      endTime: '18:00',
      actualDays: 1,
      reason: '个人事务处理',
      status: 'pending',
      createdAt: now,
      approvals: [
        { id: 'ap1', applicationId: id || 'app1', approverId: 'u2', approverName: '李四', level: 1, status: 'pending', comment: '', approvedAt: null },
      ],
    } as LeaveApplication;
  }

  if (path.startsWith('/approval/')) {
    return { success: true };
  }

  if (path === '/attendance/checkin') {
    return { success: true, time: new Date().toISOString() };
  }

  if (path === '/attendance/records') {
    const records: AttendanceRecord[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      records.push({
        id: 'r' + i,
        userId: 'u1',
        date: dateStr,
        checkIn: i === 0 ? null : '09:0' + (i % 5),
        checkOut: i === 0 ? null : '18:1' + (i % 5),
        workHours: 8 + (i % 3),
        status: i === 0 ? 'normal' : (i % 5 === 0 ? 'late' : 'normal'),
        exceptionId: i % 5 === 0 ? 'ex' + i : null,
      });
    }
    return records;
  }

  if (path === '/attendance/calendar') {
    const records: AttendanceRecord[] = [];
    const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(new Date().getFullYear(), new Date().getMonth(), i);
      const dateStr = d.toISOString().slice(0, 10);
      const day = d.getDay();
      let status: AttendanceRecord['status'] = 'normal';
      if (day === 0 || day === 6) status = 'weekend';
      else if (i % 7 === 0) status = 'late';
      else if (i % 11 === 0) status = 'leave';
      records.push({
        id: 'cr' + i,
        userId: 'u1',
        date: dateStr,
        checkIn: status !== 'weekend' && status !== 'leave' ? '09:00' : null,
        checkOut: status !== 'weekend' && status !== 'leave' ? '18:00' : null,
        workHours: status !== 'weekend' && status !== 'leave' ? 8 : 0,
        status,
        exceptionId: null,
      });
    }
    return records;
  }

  if (path === '/attendance/exceptions') {
    return [
      { id: 'ex1', userId: 'u1', date: '2026-06-15', type: 'late', minutes: 15, relatedLeaveId: null, makeupRequestId: null, resolved: false, remark: '交通拥堵' },
      { id: 'ex2', userId: 'u1', date: '2026-06-12', type: 'miss_checkin', minutes: 0, relatedLeaveId: null, makeupRequestId: 'mk1', resolved: false, remark: '' },
      { id: 'ex3', userId: 'u1', date: '2026-06-08', type: 'early_leave', minutes: 30, relatedLeaveId: null, makeupRequestId: null, resolved: true, remark: '已补卡' },
    ] as AttendanceException[];
  }

  if (path === '/attendance/makeup') {
    return { success: true };
  }

  if (path === '/stats/leave') {
    return [
      { leaveTypeId: 'lt1', leaveTypeName: '年假', totalDays: 5, count: 2 },
      { leaveTypeId: 'lt2', leaveTypeName: '病假', totalDays: 3, count: 1 },
      { leaveTypeId: 'lt3', leaveTypeName: '事假', totalDays: 2, count: 1 },
      { leaveTypeId: 'lt4', leaveTypeName: '调休', totalDays: 4, count: 3 },
    ] as LeaveStats[];
  }

  if (path === '/stats/attendance') {
    return {
      totalWorkDays: 22,
      normalDays: 18,
      lateDays: 2,
      earlyDays: 1,
      absentDays: 0,
      leaveDays: 1,
      attendanceRate: 95.5,
    } as AttendanceStats;
  }

  if (path === '/holidays') {
    return [
      { date: '2026-01-01', name: '元旦', type: 'holiday' },
      { date: '2026-02-16', name: '春节', type: 'holiday' },
      { date: '2026-02-17', name: '春节', type: 'holiday' },
      { date: '2026-04-06', name: '清明节', type: 'holiday' },
      { date: '2026-05-01', name: '劳动节', type: 'holiday' },
      { date: '2026-06-19', name: '端午节', type: 'holiday' },
      { date: '2026-10-01', name: '国庆节', type: 'holiday' },
    ] as Holiday[];
  }

  if (path === '/settings') {
    return { workStartTime: '09:00', workEndTime: '18:00', lateThreshold: 10 };
  }

  return {};
}

export const api = {
  auth: {
    login: (userId: string) => request<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify({ userId }) }),
  },
  users: {
    me: () => request<User>('/users/me'),
    list: () => request<User[]>('/users'),
  },
  leave: {
    types: () => request<LeaveType[]>('/settings/leave-types'),
    quotas: (userId?: string) => request<LeaveQuota[]>('/leave/quotas', { params: { userId } }),
    logs: (quotaId?: string) => request<QuotaLog[]>('/leave/quota-logs', { params: { quotaId } }),
    applications: (params?: { userId?: string; status?: string }) =>
      request<LeaveApplication[]>('/leave/applications', { params }),
    application: (id: string) => request<LeaveApplication>(`/leave/applications/${id}`),
    apply: (data: Partial<LeaveApplication>) =>
      request<LeaveApplication>('/leave/applications', { method: 'POST', body: JSON.stringify(data) }),
  },
  approval: {
    pending: () => request<LeaveApplication[]>('/approval/pending'),
    history: () => request<LeaveApplication[]>('/approval/history'),
    approve: (applicationId: string, comment: string) =>
      request<{ success: boolean }>(`/approval/${applicationId}/approve`, {
        method: 'POST',
        body: JSON.stringify({ comment }),
      }),
    reject: (applicationId: string, comment: string) =>
      request<{ success: boolean }>(`/approval/${applicationId}/reject`, {
        method: 'POST',
        body: JSON.stringify({ comment }),
      }),
  },
  attendance: {
    checkin: (type: 'checkin' | 'checkout') =>
      request<{ success: boolean; time: string }>('/attendance/checkin', {
        method: 'POST',
        body: JSON.stringify({ type }),
      }),
    records: (params?: { startDate?: string; endDate?: string }) =>
      request<AttendanceRecord[]>('/attendance/records', { params }),
    calendar: (year?: number, month?: number) =>
      request<AttendanceRecord[]>('/attendance/calendar', { params: { year, month } }),
    exceptions: () => request<AttendanceException[]>('/attendance/exceptions'),
    makeup: (data: Partial<MakeupRequest>) =>
      request<{ success: boolean }>('/attendance/makeup', { method: 'POST', body: JSON.stringify(data) }),
  },
  stats: {
    leave: () => request<LeaveStats[]>('/stats/leave'),
    attendance: () => request<AttendanceStats>('/stats/attendance'),
  },
  holidays: {
    list: () => request<Holiday[]>('/settings/holidays'),
  },
  settings: {
    get: () => request<Record<string, unknown>>('/settings'),
    update: (data: Record<string, unknown>) =>
      request<Record<string, unknown>>('/settings', { method: 'PUT', body: JSON.stringify(data) }),
  },
};

export default api;
