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
import {
  mockUsers,
  mockLeaveTypes,
  mockHolidays,
  generateMockQuotas,
  generateMockApplications,
  generateMockAttendanceRecords,
  generateMockExceptions,
  generateMockMakeupRequests,
  mockQuotaLogs,
} from './mockData.js';

interface DataStore {
  users: User[];
  leaveTypes: LeaveType[];
  holidays: Holiday[];
  quotas: LeaveQuota[];
  applications: LeaveApplication[];
  attendanceRecords: AttendanceRecord[];
  exceptions: AttendanceException[];
  makeupRequests: MakeupRequest[];
  quotaLogs: QuotaLog[];
}

class Store {
  private data: DataStore;

  constructor() {
    this.data = {
      users: [...mockUsers],
      leaveTypes: [...mockLeaveTypes],
      holidays: [...mockHolidays],
      quotas: generateMockQuotas(),
      applications: generateMockApplications(),
      attendanceRecords: generateMockAttendanceRecords(),
      exceptions: generateMockExceptions(),
      makeupRequests: generateMockMakeupRequests(),
      quotaLogs: [...mockQuotaLogs],
    };
  }

  getUsers(): User[] {
    return this.data.users;
  }

  getUserById(id: string): User | undefined {
    return this.data.users.find((u) => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.data.users.find((u) => u.email === email);
  }

  getLeaveTypes(): LeaveType[] {
    return this.data.leaveTypes;
  }

  getLeaveTypeById(id: string): LeaveType | undefined {
    return this.data.leaveTypes.find((lt) => lt.id === id);
  }

  getLeaveTypeByCode(code: string): LeaveType | undefined {
    return this.data.leaveTypes.find((lt) => lt.code === code);
  }

  getHolidays(): Holiday[] {
    return this.data.holidays;
  }

  getQuotas(): LeaveQuota[] {
    return this.data.quotas;
  }

  getQuotasByUser(userId: string): LeaveQuota[] {
    return this.data.quotas.filter((q) => q.userId === userId);
  }

  getQuotaByUserAndType(userId: string, leaveTypeId: string, year?: number): LeaveQuota | undefined {
    const targetYear = year ?? new Date().getFullYear();
    return this.data.quotas.find(
      (q) => q.userId === userId && q.leaveTypeId === leaveTypeId && q.year === targetYear,
    );
  }

  updateQuota(quota: LeaveQuota): void {
    const idx = this.data.quotas.findIndex((q) => q.id === quota.id);
    if (idx !== -1) {
      this.data.quotas[idx] = quota;
    }
  }

  addQuota(quota: LeaveQuota): void {
    this.data.quotas.push(quota);
  }

  getQuotaLogs(): QuotaLog[] {
    return this.data.quotaLogs;
  }

  getQuotaLogsByUser(userId: string): QuotaLog[] {
    const userQuotaIds = new Set(
      this.data.quotas.filter((q) => q.userId === userId).map((q) => q.id),
    );
    return this.data.quotaLogs.filter((log) => userQuotaIds.has(log.quotaId));
  }

  addQuotaLog(log: QuotaLog): void {
    this.data.quotaLogs.push(log);
  }

  getApplications(): LeaveApplication[] {
    return this.data.applications;
  }

  getApplicationsByUser(userId: string): LeaveApplication[] {
    return this.data.applications.filter((a) => a.userId === userId);
  }

  getApplicationsByApprover(approverId: string): LeaveApplication[] {
    return this.data.applications.filter((a) =>
      a.approvals.some((ap) => ap.approverId === approverId),
    );
  }

  getApplicationById(id: string): LeaveApplication | undefined {
    return this.data.applications.find((a) => a.id === id);
  }

  addApplication(application: LeaveApplication): void {
    this.data.applications.push(application);
  }

  updateApplication(application: LeaveApplication): void {
    const idx = this.data.applications.findIndex((a) => a.id === application.id);
    if (idx !== -1) {
      this.data.applications[idx] = application;
    }
  }

  getAttendanceRecords(): AttendanceRecord[] {
    return this.data.attendanceRecords;
  }

  getAttendanceRecordsByUser(userId: string): AttendanceRecord[] {
    return this.data.attendanceRecords.filter((r) => r.userId === userId);
  }

  getAttendanceRecordsByUserAndDateRange(
    userId: string,
    startDate: string,
    endDate: string,
  ): AttendanceRecord[] {
    return this.data.attendanceRecords.filter(
      (r) => r.userId === userId && r.date >= startDate && r.date <= endDate,
    );
  }

  getAttendanceRecordByUserAndDate(userId: string, date: string): AttendanceRecord | undefined {
    return this.data.attendanceRecords.find((r) => r.userId === userId && r.date === date);
  }

  addAttendanceRecord(record: AttendanceRecord): void {
    this.data.attendanceRecords.push(record);
  }

  updateAttendanceRecord(record: AttendanceRecord): void {
    const idx = this.data.attendanceRecords.findIndex((r) => r.id === record.id);
    if (idx !== -1) {
      this.data.attendanceRecords[idx] = record;
    }
  }

  getExceptions(): AttendanceException[] {
    return this.data.exceptions;
  }

  getExceptionsByUser(userId: string): AttendanceException[] {
    return this.data.exceptions.filter((e) => e.userId === userId);
  }

  getExceptionById(id: string): AttendanceException | undefined {
    return this.data.exceptions.find((e) => e.id === id);
  }

  addException(exception: AttendanceException): void {
    this.data.exceptions.push(exception);
  }

  updateException(exception: AttendanceException): void {
    const idx = this.data.exceptions.findIndex((e) => e.id === exception.id);
    if (idx !== -1) {
      this.data.exceptions[idx] = exception;
    }
  }

  getMakeupRequests(): MakeupRequest[] {
    return this.data.makeupRequests;
  }

  getMakeupRequestsByUser(userId: string): MakeupRequest[] {
    return this.data.makeupRequests.filter((m) => m.userId === userId);
  }

  getMakeupRequestById(id: string): MakeupRequest | undefined {
    return this.data.makeupRequests.find((m) => m.id === id);
  }

  addMakeupRequest(request: MakeupRequest): void {
    this.data.makeupRequests.push(request);
  }

  updateMakeupRequest(request: MakeupRequest): void {
    const idx = this.data.makeupRequests.findIndex((m) => m.id === request.id);
    if (idx !== -1) {
      this.data.makeupRequests[idx] = request;
    }
  }
}

export const store = new Store();
