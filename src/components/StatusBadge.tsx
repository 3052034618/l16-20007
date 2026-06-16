import type { LeaveApplicationStatus, AttendanceStatus, AttendanceExceptionType } from '../../shared/types';
import { leaveStatusLabel, attendanceStatusLabel, exceptionTypeLabel } from '../../shared/utils';

interface LeaveStatusBadgeProps {
  status: LeaveApplicationStatus;
}

export function LeaveStatusBadge({ status }: LeaveStatusBadgeProps) {
  const variants: Record<LeaveApplicationStatus, string> = {
    pending: 'badge-warning',
    approved: 'badge-success',
    rejected: 'badge-danger',
    cancelled: 'badge-zinc',
  };
  return <span className={variants[status]}>{leaveStatusLabel(status)}</span>;
}

interface ApprovalStatusBadgeProps {
  status: 'pending' | 'approved' | 'rejected';
}

export function ApprovalStatusBadge({ status }: ApprovalStatusBadgeProps) {
  const variants: Record<'pending' | 'approved' | 'rejected', string> = {
    pending: 'badge-warning',
    approved: 'badge-success',
    rejected: 'badge-danger',
  };
  const labels: Record<'pending' | 'approved' | 'rejected', string> = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝',
  };
  return <span className={variants[status]}>{labels[status]}</span>;
}

interface AttendanceStatusBadgeProps {
  status: AttendanceStatus;
}

export function AttendanceStatusBadge({ status }: AttendanceStatusBadgeProps) {
  const variants: Record<AttendanceStatus, string> = {
    normal: 'badge-success',
    late: 'badge-warning',
    early: 'badge-warning',
    absent: 'badge-danger',
    leave: 'badge-info',
    weekend: 'badge-zinc',
    holiday: 'badge-zinc',
  };
  return <span className={variants[status]}>{attendanceStatusLabel(status)}</span>;
}

interface ExceptionTypeBadgeProps {
  type: AttendanceExceptionType;
}

export function ExceptionTypeBadge({ type }: ExceptionTypeBadgeProps) {
  const variants: Record<AttendanceExceptionType, string> = {
    late: 'badge-warning',
    early_leave: 'badge-warning',
    absent: 'badge-danger',
    miss_checkin: 'badge-danger',
    miss_checkout: 'badge-danger',
  };
  return <span className={variants[type]}>{exceptionTypeLabel(type)}</span>;
}
