import type { LeaveStats, AttendanceStats } from '../../shared/types.js';
import { isWorkDay } from '../../shared/utils.js';
import { eachDayOfInterval, parseISO, format } from 'date-fns';
import { store } from '../data/store.js';

export function getLeaveStats(params?: {
  userId?: string;
  year?: number;
  month?: number;
}): LeaveStats[] {
  const leaveTypes = store.getLeaveTypes();
  const statsMap: Record<string, LeaveStats> = {};

  for (const leaveType of leaveTypes) {
    statsMap[leaveType.id] = {
      leaveTypeId: leaveType.id,
      leaveTypeName: leaveType.name,
      totalDays: 0,
      count: 0,
    };
  }

  let applications = store.getApplications();
  applications = applications.filter((a) => a.status === 'approved');

  if (params?.userId) {
    applications = applications.filter((a) => a.userId === params.userId);
  }

  if (params?.year) {
    applications = applications.filter((a) => {
      const appYear = new Date(a.startDate).getFullYear();
      return appYear === params.year;
    });
  }

  if (params?.month) {
    applications = applications.filter((a) => {
      const appMonth = new Date(a.startDate).getMonth() + 1;
      return appMonth === params.month;
    });
  }

  for (const app of applications) {
    if (statsMap[app.leaveTypeId]) {
      statsMap[app.leaveTypeId].totalDays += app.actualDays;
      statsMap[app.leaveTypeId].count += 1;
    }
  }

  return Object.values(statsMap);
}

export function getAttendanceStats(params?: {
  userId?: string;
  year?: number;
  month?: number;
}): AttendanceStats {
  const now = new Date();
  const targetYear = params?.year ?? now.getFullYear();
  const targetMonth = params?.month ?? now.getMonth() + 1;

  const startDate = `${targetYear}-${String(targetMonth).padStart(2, '0')}-01`;
  const lastDay = new Date(targetYear, targetMonth, 0).getDate();
  const endDate = `${targetYear}-${String(targetMonth).padStart(2, '0')}-${lastDay}`;

  const holidays = store.getHolidays();
  const days = eachDayOfInterval({
    start: parseISO(startDate),
    end: parseISO(endDate),
  });

  let totalWorkDays = 0;
  for (const day of days) {
    const dayStr = format(day, 'yyyy-MM-dd');
    if (isWorkDay(dayStr, holidays)) {
      totalWorkDays++;
    }
  }

  let normalDays = 0;
  let lateDays = 0;
  let earlyDays = 0;
  let absentDays = 0;
  let leaveDays = 0;

  const userIds = params?.userId ? [params.userId] : store.getUsers().map((u) => u.id);

  for (const userId of userIds) {
    const records = store.getAttendanceRecordsByUserAndDateRange(userId, startDate, endDate);
    for (const record of records) {
      if (!isWorkDay(record.date, holidays)) continue;
      switch (record.status) {
        case 'normal':
          normalDays++;
          break;
        case 'late':
          lateDays++;
          break;
        case 'early':
          earlyDays++;
          break;
        case 'absent':
          absentDays++;
          break;
        case 'leave':
          leaveDays++;
          break;
      }
    }
  }

  const actualTotal = userIds.length * totalWorkDays;
  const attendedDays = normalDays + lateDays + earlyDays + leaveDays;
  const attendanceRate = actualTotal > 0 ? Math.round((attendedDays / actualTotal) * 10000) / 100 : 0;

  return {
    totalWorkDays: actualTotal,
    normalDays,
    lateDays,
    earlyDays,
    absentDays,
    leaveDays,
    attendanceRate,
  };
}
