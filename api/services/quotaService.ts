import type { LeaveQuota, QuotaLog } from '../../shared/types.js';
import { uid } from '../../shared/utils.js';
import { store } from '../data/store.js';

export function freezeQuota(
  userId: string,
  leaveTypeId: string,
  days: number,
  applicationId: string,
): { success: boolean; message?: string } {
  const quota = store.getQuotaByUserAndType(userId, leaveTypeId);
  if (!quota) {
    return { success: false, message: '未找到对应的假期额度' };
  }

  const remaining = quota.total - quota.used - quota.frozen;
  if (remaining < days) {
    return { success: false, message: `假期额度不足，剩余 ${remaining} 天` };
  }

  quota.frozen += days;
  quota.remaining = quota.total - quota.used - quota.frozen;
  store.updateQuota(quota);

  const log: QuotaLog = {
    id: uid(),
    quotaId: quota.id,
    applicationId,
    type: 'freeze',
    amount: days,
    remark: `冻结额度 ${days} 天`,
    createdAt: new Date().toISOString(),
  };
  store.addQuotaLog(log);

  return { success: true };
}

export function deductQuota(applicationId: string): { success: boolean; message?: string } {
  const application = store.getApplicationById(applicationId);
  if (!application) {
    return { success: false, message: '未找到申请记录' };
  }

  const quota = store.getQuotaByUserAndType(application.userId, application.leaveTypeId);
  if (!quota) {
    return { success: false, message: '未找到对应的假期额度' };
  }

  if (quota.frozen < application.actualDays) {
    return { success: false, message: '冻结额度不足' };
  }

  quota.frozen -= application.actualDays;
  quota.used += application.actualDays;
  quota.remaining = quota.total - quota.used - quota.frozen;
  store.updateQuota(quota);

  const log: QuotaLog = {
    id: uid(),
    quotaId: quota.id,
    applicationId,
    type: 'deduct',
    amount: application.actualDays,
    remark: `扣减额度 ${application.actualDays} 天`,
    createdAt: new Date().toISOString(),
  };
  store.addQuotaLog(log);

  return { success: true };
}

export function unfreezeQuota(applicationId: string): { success: boolean; message?: string } {
  const application = store.getApplicationById(applicationId);
  if (!application) {
    return { success: false, message: '未找到申请记录' };
  }

  const quota = store.getQuotaByUserAndType(application.userId, application.leaveTypeId);
  if (!quota) {
    return { success: false, message: '未找到对应的假期额度' };
  }

  if (quota.frozen < application.actualDays) {
    return { success: false, message: '冻结额度不足' };
  }

  quota.frozen -= application.actualDays;
  quota.remaining = quota.total - quota.used - quota.frozen;
  store.updateQuota(quota);

  const log: QuotaLog = {
    id: uid(),
    quotaId: quota.id,
    applicationId,
    type: 'unfreeze',
    amount: application.actualDays,
    remark: `解冻额度 ${application.actualDays} 天`,
    createdAt: new Date().toISOString(),
  };
  store.addQuotaLog(log);

  return { success: true };
}

export function getQuotasByUser(userId: string): LeaveQuota[] {
  const quotas = store.getQuotasByUser(userId);
  return quotas.map((q) => ({
    ...q,
    remaining: q.total - q.used - q.frozen,
  }));
}

export function getQuotaLogs(userId: string): QuotaLog[] {
  return store.getQuotaLogsByUser(userId);
}

export function resetYearlyQuotas(year: number): { success: boolean; resetCount: number } {
  const leaveTypes = store.getLeaveTypes();
  const users = store.getUsers();
  let resetCount = 0;

  for (const user of users) {
    for (const leaveType of leaveTypes) {
      const quota = store.getQuotaByUserAndType(user.id, leaveType.id, year);
      if (quota) {
        if (leaveType.carryOver) {
          quota.used = 0;
        } else {
          quota.used = 0;
          quota.frozen = 0;
          quota.total = leaveType.annualQuota;
        }
        quota.remaining = quota.total - quota.used - quota.frozen;
        store.updateQuota(quota);
      } else {
        const newQuota: LeaveQuota = {
          id: uid(),
          userId: user.id,
          leaveTypeId: leaveType.id,
          year,
          total: leaveType.annualQuota,
          used: 0,
          frozen: 0,
          remaining: leaveType.annualQuota,
        };
        store.addQuota(newQuota);
      }
      resetCount++;
    }
  }

  return { success: true, resetCount };
}
