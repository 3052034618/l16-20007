import {
  eachDayOfInterval,
  isWeekend,
  parseISO,
  format,
  differenceInMinutes,
} from 'date-fns';
import type { Holiday } from './types';

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function isHoliday(dateStr: string, holidays: Holiday[]): boolean {
  return holidays.some(
    (h) => h.date === dateStr && h.type === 'holiday');
}

export function isExtraWorkday(dateStr: string, holidays: Holiday[]): boolean {
  return holidays.some(
    (h) => h.date === dateStr && h.type === 'workday');
}

export function isWorkDay(dateStr: string, holidays: Holiday[]): boolean {
  const date = parseISO(dateStr);
  if (isExtraWorkday(dateStr, holidays)) return true;
  if (isHoliday(dateStr, holidays)) return false;
  return !isWeekend(date);
}

export interface LeaveDayParams {
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  holidays: Holiday[];
}

export function calculateLeaveDays(params: LeaveDayParams): number {
  const { startDate, endDate, startTime, endTime, holidays } = params;
  const start = parseISO(startDate);
  const end = parseISO(endDate);

  const startDt = format(start, 'HH:mm');
  const endDt = format(end, 'HH:mm');

  const WORK_START = '09:00';
  const WORK_END = '18:00';
  const WORK_HOURS = 9;

  const days = eachDayOfInterval({ start, end });
  let total = 0;

  for (let i = 0; i < days.length; i++) {
    const dayStr = format(days[i], 'yyyy-MM-dd');
    if (!isWorkDay(dayStr, holidays)) continue;

    if (days.length === 1) {
      const effStart = startDt > WORK_START ? startDt : WORK_START;
      const effEnd = endDt < WORK_END ? endDt : WORK_END;
      const mins = differenceInMinutes(
        parseISO(`${dayStr}T${effEnd}`),
        parseISO(`${dayStr}T${effStart}`),
      );
      total += Math.max(0, mins / 60 / WORK_HOURS);
    } else if (i === 0) {
      const effStart = startDt > WORK_START ? startDt : WORK_START;
      const mins = differenceInMinutes(
        parseISO(`${dayStr}T${WORK_END}`),
        parseISO(`${dayStr}T${effStart}`),
      );
      total += Math.max(0, mins / 60 / WORK_HOURS);
    } else if (i === days.length - 1) {
      const effEnd = endDt < WORK_END ? endDt : WORK_END;
      const mins = differenceInMinutes(
        parseISO(`${dayStr}T${effEnd}`),
        parseISO(`${dayStr}T${WORK_START}`),
      );
      total += Math.max(0, mins / 60 / WORK_HOURS);
    } else {
      total += 1;
    }
  }

  return Math.round(total * 2) / 2;
}

export function getLeaveTypeColor(code: string): string {
  const map: Record<string, string> = {
    annual: '#2e6398',
    sick: '#10b981',
    personal: '#f59e0b',
    compensatory: '#3b82f6',
    marriage: '#ec4899',
    maternity: '#a855f7',
    funeral: '#6b7280',
  };
  return map[code] || '#6b7280';
}

export function formatMinutes(min: number): string {
  if (min < 60) return `${min}分钟`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h}小时${m}分` : `${h}小时`;
}

export function exceptionTypeLabel(type: string): string {
  const map: Record<string, string> = {
    late: '迟到',
    early_leave: '早退',
    absent: '缺勤',
    miss_checkin: '漏打上班卡',
    miss_checkout: '漏打下班卡',
  };
  return map[type] || type;
}

export function leaveStatusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: '审批中',
    approved: '已通过',
    rejected: '已拒绝',
    cancelled: '已取消',
  };
  return map[status] || status;
}

export function leaveTypeLabel(code: string): string {
  const map: Record<string, string> = {
    annual: '年假',
    sick: '病假',
    personal: '事假',
    compensatory: '调休',
    marriage: '婚假',
    maternity: '产假',
    funeral: '丧假',
  };
  return map[code] || code;
}

export function attendanceStatusLabel(status: string): string {
  const map: Record<string, string> = {
    normal: '正常',
    late: '迟到',
    early: '早退',
    absent: '缺勤',
    leave: '请假',
    weekend: '周末',
    holiday: '节假日',
  };
  return map[status] || status;
}
