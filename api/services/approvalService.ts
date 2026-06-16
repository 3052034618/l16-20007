import type { LeaveApplication } from '../../shared/types.js';
import { store } from '../data/store.js';
import { deductQuota, unfreezeQuota } from './quotaService.js';

export function approve(
  applicationId: string,
  approverId: string,
  comment: string = '',
): { success: boolean; message?: string; application?: LeaveApplication } {
  const application = store.getApplicationById(applicationId);
  if (!application) {
    return { success: false, message: '申请不存在' };
  }

  if (application.status !== 'pending') {
    return { success: false, message: '申请状态不允许审批' };
  }

  const approval = application.approvals.find(
    (ap) => ap.approverId === approverId && ap.status === 'pending',
  );
  if (!approval) {
    return { success: false, message: '您没有权限审批此申请或已审批' };
  }

  approval.status = 'approved';
  approval.comment = comment;
  approval.approvedAt = new Date().toISOString();

  const allApproved = application.approvals.every((ap) => ap.status === 'approved');
  if (allApproved) {
    application.status = 'approved';
    const deductResult = deductQuota(applicationId);
    if (!deductResult.success) {
      return deductResult;
    }
  }

  store.updateApplication(application);
  return { success: true, application };
}

export function reject(
  applicationId: string,
  approverId: string,
  comment: string = '',
): { success: boolean; message?: string; application?: LeaveApplication } {
  const application = store.getApplicationById(applicationId);
  if (!application) {
    return { success: false, message: '申请不存在' };
  }

  if (application.status !== 'pending') {
    return { success: false, message: '申请状态不允许审批' };
  }

  const approval = application.approvals.find(
    (ap) => ap.approverId === approverId && ap.status === 'pending',
  );
  if (!approval) {
    return { success: false, message: '您没有权限审批此申请或已审批' };
  }

  approval.status = 'rejected';
  approval.comment = comment;
  approval.approvedAt = new Date().toISOString();

  application.status = 'rejected';

  const unfreezeResult = unfreezeQuota(applicationId);
  if (!unfreezeResult.success) {
    return unfreezeResult;
  }

  store.updateApplication(application);
  return { success: true, application };
}
