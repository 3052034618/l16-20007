import type {
  User,
  LeaveType,
  Holiday,
  LeaveQuota,
  LeaveApplication,
  AttendanceRecord,
  AttendanceException,
  MakeupRequest,
  QuotaLog,
} from '../../shared/types.js';
import { uid, getLeaveTypeColor } from '../../shared/utils.js';

export const mockUsers: User[] = [
  {
    id: 'u001',
    name: '张三',
    email: 'zhangsan@company.com',
    role: 'employee',
    department: '技术部',
    managerId: 'u003',
    avatar: '',
  },
  {
    id: 'u002',
    name: '李四',
    email: 'lisi@company.com',
    role: 'employee',
    department: '技术部',
    managerId: 'u003',
    avatar: '',
  },
  {
    id: 'u003',
    name: '王主管',
    email: 'wangmanager@company.com',
    role: 'manager',
    department: '技术部',
    managerId: 'u004',
    avatar: '',
  },
  {
    id: 'u004',
    name: '陈总监',
    email: 'chendirector@company.com',
    role: 'manager',
    department: '研发中心',
    managerId: 'u005',
    avatar: '',
  },
  {
    id: 'u005',
    name: '赵HR',
    email: 'zhaohr@company.com',
    role: 'hr',
    department: '人事部',
    managerId: null,
    avatar: '',
  },
  {
    id: 'u006',
    name: '孙管理员',
    email: 'sunadmin@company.com',
    role: 'admin',
    department: '信息部',
    managerId: null,
    avatar: '',
  },
];

export const mockLeaveTypes: LeaveType[] = [
  {
    id: 'lt001',
    name: '年假',
    code: 'annual',
    unit: 'day',
    annualQuota: 10,
    carryOver: true,
    color: getLeaveTypeColor('annual'),
  },
  {
    id: 'lt002',
    name: '病假',
    code: 'sick',
    unit: 'day',
    annualQuota: 15,
    carryOver: false,
    color: getLeaveTypeColor('sick'),
  },
  {
    id: 'lt003',
    name: '事假',
    code: 'personal',
    unit: 'day',
    annualQuota: 5,
    carryOver: false,
    color: getLeaveTypeColor('personal'),
  },
  {
    id: 'lt004',
    name: '调休',
    code: 'compensatory',
    unit: 'day',
    annualQuota: 10,
    carryOver: true,
    color: getLeaveTypeColor('compensatory'),
  },
  {
    id: 'lt005',
    name: '婚假',
    code: 'marriage',
    unit: 'day',
    annualQuota: 10,
    carryOver: false,
    color: getLeaveTypeColor('marriage'),
  },
  {
    id: 'lt006',
    name: '产假',
    code: 'maternity',
    unit: 'day',
    annualQuota: 158,
    carryOver: false,
    color: getLeaveTypeColor('maternity'),
  },
  {
    id: 'lt007',
    name: '丧假',
    code: 'funeral',
    unit: 'day',
    annualQuota: 3,
    carryOver: false,
    color: getLeaveTypeColor('funeral'),
  },
];

export const mockHolidays: Holiday[] = [
  { date: '2026-01-01', name: '元旦', type: 'holiday' },
  { date: '2026-01-02', name: '元旦', type: 'holiday' },
  { date: '2026-01-03', name: '元旦', type: 'holiday' },
  { date: '2026-02-15', name: '春节', type: 'workday' },
  { date: '2026-02-16', name: '春节', type: 'holiday' },
  { date: '2026-02-17', name: '春节', type: 'holiday' },
  { date: '2026-02-18', name: '春节', type: 'holiday' },
  { date: '2026-02-19', name: '春节', type: 'holiday' },
  { date: '2026-02-20', name: '春节', type: 'holiday' },
  { date: '2026-02-21', name: '春节', type: 'holiday' },
  { date: '2026-02-22', name: '春节', type: 'holiday' },
  { date: '2026-02-28', name: '春节', type: 'workday' },
  { date: '2026-04-04', name: '清明节', type: 'holiday' },
  { date: '2026-04-05', name: '清明节', type: 'holiday' },
  { date: '2026-04-06', name: '清明节', type: 'holiday' },
  { date: '2026-05-01', name: '劳动节', type: 'holiday' },
  { date: '2026-05-02', name: '劳动节', type: 'holiday' },
  { date: '2026-05-03', name: '劳动节', type: 'holiday' },
  { date: '2026-05-04', name: '劳动节', type: 'holiday' },
  { date: '2026-05-05', name: '劳动节', type: 'holiday' },
  { date: '2026-04-26', name: '劳动节', type: 'workday' },
  { date: '2026-05-09', name: '劳动节', type: 'workday' },
  { date: '2026-06-19', name: '端午节', type: 'holiday' },
  { date: '2026-06-20', name: '端午节', type: 'holiday' },
  { date: '2026-06-21', name: '端午节', type: 'holiday' },
  { date: '2026-09-25', name: '中秋节', type: 'holiday' },
  { date: '2026-09-26', name: '中秋节', type: 'holiday' },
  { date: '2026-09-27', name: '中秋节', type: 'holiday' },
  { date: '2026-10-01', name: '国庆节', type: 'holiday' },
  { date: '2026-10-02', name: '国庆节', type: 'holiday' },
  { date: '2026-10-03', name: '国庆节', type: 'holiday' },
  { date: '2026-10-04', name: '国庆节', type: 'holiday' },
  { date: '2026-10-05', name: '国庆节', type: 'holiday' },
  { date: '2026-10-06', name: '国庆节', type: 'holiday' },
  { date: '2026-10-07', name: '国庆节', type: 'holiday' },
  { date: '2026-09-27', name: '国庆节', type: 'workday' },
  { date: '2026-10-10', name: '国庆节', type: 'workday' },
];

export function generateMockQuotas(): LeaveQuota[] {
  const quotas: LeaveQuota[] = [];
  const currentYear = new Date().getFullYear();
  for (const user of mockUsers) {
    for (const leaveType of mockLeaveTypes) {
      let used = 0;
      let frozen = 0;
      if (user.id === 'u001' && leaveType.code === 'annual') {
        used = 3;
        frozen = 2;
      }
      if (user.id === 'u001' && leaveType.code === 'sick') {
        used = 1;
      }
      if (user.id === 'u002' && leaveType.code === 'annual') {
        used = 2;
      }
      quotas.push({
        id: `q_${user.id}_${leaveType.id}`,
        userId: user.id,
        leaveTypeId: leaveType.id,
        year: currentYear,
        total: leaveType.annualQuota,
        used,
        frozen,
        remaining: leaveType.annualQuota - used - frozen,
      });
    }
  }
  return quotas;
}

export function generateMockApplications(): LeaveApplication[] {
  const now = new Date();
  const applications: LeaveApplication[] = [
    {
      id: 'app001',
      userId: 'u001',
      applicantName: '张三',
      leaveTypeId: 'lt001',
      leaveTypeName: '年假',
      leaveTypeCode: 'annual',
      startDate: '2026-06-20',
      endDate: '2026-06-21',
      startTime: '09:00',
      endTime: '18:00',
      actualDays: 2,
      reason: '家中有事需要处理',
      status: 'approved',
      createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      approvals: [
        {
          id: 'apr001',
          applicationId: 'app001',
          approverId: 'u003',
          approverName: '王主管',
          level: 1,
          status: 'approved',
          comment: '同意',
          approvedAt: new Date(now.getTime() - 9 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
    },
    {
      id: 'app002',
      userId: 'u001',
      applicantName: '张三',
      leaveTypeId: 'lt001',
      leaveTypeName: '年假',
      leaveTypeCode: 'annual',
      startDate: '2026-07-01',
      endDate: '2026-07-02',
      startTime: '09:00',
      endTime: '18:00',
      actualDays: 2,
      reason: '外出旅游',
      status: 'pending',
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      approvals: [
        {
          id: 'apr002',
          applicationId: 'app002',
          approverId: 'u003',
          approverName: '王主管',
          level: 1,
          status: 'pending',
          comment: '',
          approvedAt: null,
        },
      ],
    },
    {
      id: 'app003',
      userId: 'u002',
      applicantName: '李四',
      leaveTypeId: 'lt002',
      leaveTypeName: '病假',
      leaveTypeCode: 'sick',
      startDate: '2026-06-15',
      endDate: '2026-06-15',
      startTime: '09:00',
      endTime: '18:00',
      actualDays: 1,
      reason: '身体不适，去医院检查',
      status: 'rejected',
      createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      approvals: [
        {
          id: 'apr003',
          applicationId: 'app003',
          approverId: 'u003',
          approverName: '王主管',
          level: 1,
          status: 'rejected',
          comment: '项目紧张，请安排其他时间',
          approvedAt: new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
    },
    {
      id: 'app004',
      userId: 'u002',
      applicantName: '李四',
      leaveTypeId: 'lt003',
      leaveTypeName: '事假',
      leaveTypeCode: 'personal',
      startDate: '2026-06-25',
      endDate: '2026-06-25',
      startTime: '13:00',
      endTime: '18:00',
      actualDays: 0.5,
      reason: '下午需要去办理个人事务',
      status: 'pending',
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      approvals: [
        {
          id: 'apr004',
          applicationId: 'app004',
          approverId: 'u003',
          approverName: '王主管',
          level: 1,
          status: 'pending',
          comment: '',
          approvedAt: null,
        },
      ],
    },
  ];
  return applications;
}

export function generateMockAttendanceRecords(): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayOfWeek = date.getDay();

    if (dayOfWeek === 0 || dayOfWeek === 6) {
      records.push({
        id: uid(),
        userId: 'u001',
        date: dateStr,
        checkIn: null,
        checkOut: null,
        workHours: 0,
        status: 'weekend',
        exceptionId: null,
      });
      continue;
    }

    let checkIn: string | null = `${dateStr}T08:55:00`;
    let checkOut: string | null = `${dateStr}T18:30:00`;
    let status: AttendanceRecord['status'] = 'normal';
    let exceptionId: string | null = null;
    let workHours = 9;

    if (i === 3) {
      checkIn = `${dateStr}T09:25:00`;
      status = 'late';
    }
    if (i === 5) {
      checkOut = `${dateStr}T17:15:00`;
      status = 'early';
    }
    if (i === 7) {
      checkIn = null;
      checkOut = null;
      status = 'absent';
    }
    if (i === 9) {
      checkOut = null;
      status = 'normal';
    }
    if (i === 11) {
      checkIn = null;
      status = 'normal';
    }

    records.push({
      id: uid(),
      userId: 'u001',
      date: dateStr,
      checkIn,
      checkOut,
      workHours,
      status,
      exceptionId,
    });
  }
  return records;
}

export function generateMockExceptions(): AttendanceException[] {
  const now = new Date();
  const exceptions: AttendanceException[] = [];

  const lateDate = new Date(now);
  lateDate.setDate(lateDate.getDate() - 3);
  exceptions.push({
    id: 'exc001',
    userId: 'u001',
    date: lateDate.toISOString().split('T')[0],
    type: 'late',
    minutes: 25,
    relatedLeaveId: null,
    makeupRequestId: null,
    resolved: false,
    remark: '上班迟到25分钟',
  });

  const earlyDate = new Date(now);
  earlyDate.setDate(earlyDate.getDate() - 5);
  exceptions.push({
    id: 'exc002',
    userId: 'u001',
    date: earlyDate.toISOString().split('T')[0],
    type: 'early_leave',
    minutes: 45,
    relatedLeaveId: null,
    makeupRequestId: null,
    resolved: false,
    remark: '早退45分钟',
  });

  const absentDate = new Date(now);
  absentDate.setDate(absentDate.getDate() - 7);
  exceptions.push({
    id: 'exc003',
    userId: 'u001',
    date: absentDate.toISOString().split('T')[0],
    type: 'absent',
    minutes: 540,
    relatedLeaveId: null,
    makeupRequestId: null,
    resolved: false,
    remark: '全天未打卡',
  });

  const missCheckoutDate = new Date(now);
  missCheckoutDate.setDate(missCheckoutDate.getDate() - 9);
  exceptions.push({
    id: 'exc004',
    userId: 'u001',
    date: missCheckoutDate.toISOString().split('T')[0],
    type: 'miss_checkout',
    minutes: 0,
    relatedLeaveId: null,
    makeupRequestId: 'mr001',
    resolved: false,
    remark: '漏打下班卡',
  });

  const missCheckinDate = new Date(now);
  missCheckinDate.setDate(missCheckinDate.getDate() - 11);
  exceptions.push({
    id: 'exc005',
    userId: 'u001',
    date: missCheckinDate.toISOString().split('T')[0],
    type: 'miss_checkin',
    minutes: 0,
    relatedLeaveId: null,
    makeupRequestId: null,
    resolved: false,
    remark: '漏打上班卡',
  });

  return exceptions;
}

export function generateMockMakeupRequests(): MakeupRequest[] {
  const now = new Date();
  const makeupDate = new Date(now);
  makeupDate.setDate(makeupDate.getDate() - 9);
  return [
    {
      id: 'mr001',
      userId: 'u001',
      exceptionId: 'exc004',
      date: makeupDate.toISOString().split('T')[0],
      missedType: 'checkout',
      actualTime: '18:30',
      reason: '加班忘记打卡',
      status: 'pending',
      approverId: 'u003',
      approvedAt: null,
    },
  ];
}

export const mockQuotaLogs: QuotaLog[] = [];
