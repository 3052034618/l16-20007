import type { LeaveApplication, ApprovalRecord } from '../../shared/types.js';
import { uid, calculateLeaveDays } from '../../shared/utils.js';
import { store } from '../data/store.js';
import { freezeQuota, unfreezeQuota } from './quotaService.js';

export interface CreateApplicationData {
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  reason: string;
}

export function createApplication(
  userId: string,
  data: CreateApplicationData,
): { success: boolean; message?: string; application?: LeaveApplication } {
  const user = store.getUserById(userId);
  if (!user) {
    return { success: false, message: '用户不存在' };
  }

  const leaveType = store.getLeaveTypeById(data.leaveTypeId);
  if (!leaveType) {
    return { success: false, message: '假期类型不存在' };
  }

  const holidays = store.getHolidays();
  const actualDays = calculateLeaveDays({
    startDate: data.startDate,
    endDate: data.endDate,
    startTime: data.startTime,
    endTime: data.endTime,
    holidays,
  });

  if (actualDays <= 0) {
    return { success: false, message: '有效请假天数为0，请检查日期范围' };
  }

  const applicationId = uid();

  const freezeResult = freezeQuota(userId, data.leaveTypeId, actualDays, applicationId);
  if (!freezeResult.success) {
    return freezeResult;
  }

  const approvals: ApprovalRecord[] = [];
  if (user.managerId) {
    const manager = store.getUserById(user.managerId);
    if (manager) {
      approvals.push({
        id: uid(),
        applicationId,
        approverId: manager.id,
        approverName: manager.name,
        level: 1,
        status: 'pending',
        comment: '',
        approvedAt: null,
      });
    }
  }

  const application: LeaveApplication = {
    id: applicationId,
    userId,
    applicantName: user.name,
    leaveTypeId: data.leaveTypeId,
    leaveTypeName: leaveType.name,
    leaveTypeCode: leaveType.code,
    startDate: data.startDate,
    endDate: data.endDate,
    startTime: data.startTime,
    endTime: data.endTime,
    actualDays,
    reason: data.reason,
    status: 'pending',
    createdAt: new Date().toISOString(),
    approvals,
  };

  store.addApplication(application);

  return { success: true, application };
}

export function getApplications(params?: {
  userId?: string;
  status?: string;
  approverId?: string;
}): LeaveApplication[] {
  let applications = store.getApplications();

  if (params?.userId) {
    applications = applications.filter((a) => a.userId === params.userId);
  }

  if (params?.status) {
    applications = applications.filter((a) => a.status === params.status);
  }

  if (params?.approverId) {
    applications = applications.filter((a) =>
      a.approvals.some((ap) => ap.approverId === params.approverId),
    );
  }

  return applications.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getApplicationDetail(id: string): LeaveApplication | undefined {
  return store.getApplicationById(id);
}

export { calculateLeaveDays };
