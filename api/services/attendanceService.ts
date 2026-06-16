import type {
  AttendanceRecord,
  AttendanceException,
  MakeupRequest,
  AttendanceStatus,
} from '../../shared/types.js';
import { uid, isWorkDay, isHoliday } from '../../shared/utils.js';
import { parseISO, format, differenceInMinutes, isWeekend as dateFnsIsWeekend } from 'date-fns';
import { store } from '../data/store.js';

const WORK_START = '09:00';
const WORK_END = '18:00';
const WORK_HOURS = 9;

export function checkIn(
  userId: string,
  type: 'checkin' | 'checkout',
  time?: string,
): { success: boolean; message?: string; record?: AttendanceRecord } {
  const now = new Date();
  const dateStr = time ? format(parseISO(time), 'yyyy-MM-dd') : format(now, 'yyyy-MM-dd');
  const timeStr = time ? format(parseISO(time), 'HH:mm:ss') : format(now, 'HH:mm:ss');
  const dateTimeStr = `${dateStr}T${timeStr}`;

  const holidays = store.getHolidays();

  if (!isWorkDay(dateStr, holidays)) {
    if (isHoliday(dateStr, holidays)) {
      return { success: false, message: '今日为法定节假日，无需打卡' };
    }
    if (dateFnsIsWeekend(parseISO(dateStr))) {
      return { success: false, message: '今日为周末，无需打卡' };
    }
  }

  let record = store.getAttendanceRecordByUserAndDate(userId, dateStr);

  if (!record) {
    record = {
      id: uid(),
      userId,
      date: dateStr,
      checkIn: null,
      checkOut: null,
      workHours: 0,
      status: 'normal',
      exceptionId: null,
    };
    store.addAttendanceRecord(record);
  }

  if (type === 'checkin') {
    if (record.checkIn) {
      return { success: false, message: '今日已打卡上班' };
    }
    record.checkIn = dateTimeStr;
  } else {
    if (record.checkOut) {
      return { success: false, message: '今日已打卡下班' };
    }
    if (!record.checkIn) {
      return { success: false, message: '请先打卡上班' };
    }
    record.checkOut = dateTimeStr;
  }

  if (record.checkIn && record.checkOut) {
    const mins = differenceInMinutes(parseISO(record.checkOut), parseISO(record.checkIn));
    record.workHours = Math.round((mins / 60) * 10) / 10;
  }

  record.status = calculateStatus(record);
  store.updateAttendanceRecord(record);

  detectAndCreateExceptions(userId, dateStr);

  return { success: true, record };
}

function calculateStatus(record: AttendanceRecord): AttendanceStatus {
  const holidays = store.getHolidays();
  if (!isWorkDay(record.date, holidays)) {
    if (isHoliday(record.date, holidays)) return 'holiday';
    return 'weekend';
  }

  if (!record.checkIn && !record.checkOut) {
    return 'absent';
  }

  let status: AttendanceStatus = 'normal';

  if (record.checkIn) {
    const checkInTime = format(parseISO(record.checkIn), 'HH:mm');
    if (checkInTime > WORK_START) {
      status = 'late';
    }
  }

  if (record.checkOut) {
    const checkOutTime = format(parseISO(record.checkOut), 'HH:mm');
    if (checkOutTime < WORK_END) {
      status = status === 'late' ? 'late' : 'early';
    }
  }

  return status;
}

export function getRecords(
  userId: string,
  startDate: string,
  endDate: string,
): AttendanceRecord[] {
  return store.getAttendanceRecordsByUserAndDateRange(userId, startDate, endDate);
}

export function getCalendarData(
  userId: string,
  year: number,
  month: number,
): Record<string, AttendanceRecord> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;

  const records = getRecords(userId, startDate, endDate);
  const result: Record<string, AttendanceRecord> = {};

  for (const record of records) {
    result[record.date] = record;
  }

  const holidays = store.getHolidays();
  for (let day = 1; day <= lastDay; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (!result[dateStr]) {
      let status: AttendanceStatus = 'normal';
      if (!isWorkDay(dateStr, holidays)) {
        status = isHoliday(dateStr, holidays) ? 'holiday' : 'weekend';
      }
      result[dateStr] = {
        id: uid(),
        userId,
        date: dateStr,
        checkIn: null,
        checkOut: null,
        workHours: 0,
        status,
        exceptionId: null,
      };
    }
  }

  return result;
}

export function getExceptions(
  userId?: string,
  resolved?: boolean,
): AttendanceException[] {
  let exceptions = userId ? store.getExceptionsByUser(userId) : store.getExceptions();
  if (resolved !== undefined) {
    exceptions = exceptions.filter((e) => e.resolved === resolved);
  }
  return exceptions.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export function createMakeupRequest(
  userId: string,
  exceptionId: string,
  missedType: 'checkin' | 'checkout',
  actualTime: string,
  reason: string,
): { success: boolean; message?: string; request?: MakeupRequest } {
  const exception = store.getExceptionById(exceptionId);
  if (!exception) {
    return { success: false, message: '异常记录不存在' };
  }
  if (exception.userId !== userId) {
    return { success: false, message: '无权对此异常申请补卡' };
  }
  if (exception.resolved) {
    return { success: false, message: '该异常已解决，无需补卡' };
  }

  const user = store.getUserById(userId);
  if (!user) {
    return { success: false, message: '用户不存在' };
  }

  const request: MakeupRequest = {
    id: uid(),
    userId,
    exceptionId,
    date: exception.date,
    missedType,
    actualTime,
    reason,
    status: 'pending',
    approverId: user.managerId,
    approvedAt: null,
  };

  store.addMakeupRequest(request);

  exception.makeupRequestId = request.id;
  store.updateException(exception);

  return { success: true, request };
}

export function approveMakeup(
  requestId: string,
  approverId: string,
  approved: boolean = true,
): { success: boolean; message?: string; request?: MakeupRequest } {
  const request = store.getMakeupRequestById(requestId);
  if (!request) {
    return { success: false, message: '补卡申请不存在' };
  }
  if (request.status !== 'pending') {
    return { success: false, message: '该申请已处理' };
  }
  if (request.approverId !== approverId) {
    return { success: false, message: '您无权限审批此申请' };
  }

  request.status = approved ? 'approved' : 'rejected';
  request.approvedAt = new Date().toISOString();
  store.updateMakeupRequest(request);

  if (approved) {
    const exception = store.getExceptionById(request.exceptionId);
    if (exception) {
      exception.resolved = true;
      store.updateException(exception);

      const record = store.getAttendanceRecordByUserAndDate(request.userId, request.date);
      if (record) {
        if (request.missedType === 'checkin') {
          record.checkIn = `${request.date}T${request.actualTime}`;
        } else {
          record.checkOut = `${request.date}T${request.actualTime}`;
        }
        if (record.checkIn && record.checkOut) {
          const mins = differenceInMinutes(parseISO(record.checkOut), parseISO(record.checkIn));
          record.workHours = Math.round((mins / 60) * 10) / 10;
        }
        record.status = 'normal';
        record.exceptionId = null;
        store.updateAttendanceRecord(record);
      }
    }
  }

  return { success: true, request };
}

export function relateLeaveToException(
  exceptionId: string,
  leaveApplicationId: string,
): { success: boolean; message?: string } {
  const exception = store.getExceptionById(exceptionId);
  if (!exception) {
    return { success: false, message: '异常记录不存在' };
  }

  const application = store.getApplicationById(leaveApplicationId);
  if (!application) {
    return { success: false, message: '请假申请不存在' };
  }
  if (application.status !== 'approved') {
    return { success: false, message: '仅已通过的请假申请可关联' };
  }
  if (application.userId !== exception.userId) {
    return { success: false, message: '请假申请与异常记录用户不一致' };
  }

  exception.relatedLeaveId = leaveApplicationId;
  exception.resolved = true;
  store.updateException(exception);

  const record = store.getAttendanceRecordByUserAndDate(exception.userId, exception.date);
  if (record) {
    record.status = 'leave';
    record.exceptionId = null;
    store.updateAttendanceRecord(record);
  }

  return { success: true };
}

export function detectAndCreateExceptions(userId: string, date: string): void {
  const record = store.getAttendanceRecordByUserAndDate(userId, date);
  const holidays = store.getHolidays();

  if (!isWorkDay(date, holidays)) {
    return;
  }

  if (!record) {
    const exception: AttendanceException = {
      id: uid(),
      userId,
      date,
      type: 'absent',
      minutes: 540,
      relatedLeaveId: null,
      makeupRequestId: null,
      resolved: false,
      remark: '全天未打卡',
    };
    store.addException(exception);
    return;
  }

  const existingExceptions = store
    .getExceptionsByUser(userId)
    .filter((e) => e.date === date);

  if (record.checkIn) {
    const checkInTime = format(parseISO(record.checkIn), 'HH:mm');
    if (checkInTime > WORK_START) {
      const mins = differenceInMinutes(
        parseISO(`${date}T${checkInTime}`),
        parseISO(`${date}T${WORK_START}`),
      );
      const exists = existingExceptions.some((e) => e.type === 'late');
      if (!exists) {
        const exception: AttendanceException = {
          id: uid(),
          userId,
          date,
          type: 'late',
          minutes: mins,
          relatedLeaveId: null,
          makeupRequestId: null,
          resolved: false,
          remark: `上班迟到${mins}分钟`,
        };
        store.addException(exception);
      }
    }
  } else {
    const exists = existingExceptions.some((e) => e.type === 'miss_checkin');
    if (!exists) {
      const exception: AttendanceException = {
        id: uid(),
        userId,
        date,
        type: 'miss_checkin',
        minutes: 0,
        relatedLeaveId: null,
        makeupRequestId: null,
        resolved: false,
        remark: '漏打上班卡',
      };
      store.addException(exception);
    }
  }

  if (record.checkOut) {
    const checkOutTime = format(parseISO(record.checkOut), 'HH:mm');
    if (checkOutTime < WORK_END) {
      const mins = differenceInMinutes(
        parseISO(`${date}T${WORK_END}`),
        parseISO(`${date}T${checkOutTime}`),
      );
      const exists = existingExceptions.some((e) => e.type === 'early_leave');
      if (!exists) {
        const exception: AttendanceException = {
          id: uid(),
          userId,
          date,
          type: 'early_leave',
          minutes: mins,
          relatedLeaveId: null,
          makeupRequestId: null,
          resolved: false,
          remark: `早退${mins}分钟`,
        };
        store.addException(exception);
      }
    }
  } else if (record.checkIn) {
    const exists = existingExceptions.some((e) => e.type === 'miss_checkout');
    if (!exists) {
      const exception: AttendanceException = {
        id: uid(),
        userId,
        date,
        type: 'miss_checkout',
        minutes: 0,
        relatedLeaveId: null,
        makeupRequestId: null,
        resolved: false,
        remark: '漏打下班卡',
      };
      store.addException(exception);
    }
  }
}
