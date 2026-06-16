import { Check, Clock, X } from 'lucide-react';
import { format } from 'date-fns';
import type { ApprovalRecord } from '../../shared/types';

interface ApprovalTimelineProps {
  approvals: ApprovalRecord[];
}

export function ApprovalTimeline({ approvals }: ApprovalTimelineProps) {
  return (
    <div className="space-y-4">
      {approvals.map((approval, index) => (
        <div key={approval.id} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                approval.status === 'approved'
                  ? 'bg-emerald-100 text-emerald-600'
                  : approval.status === 'rejected'
                  ? 'bg-red-100 text-red-600'
                  : 'bg-amber-100 text-amber-600'
              }`}
            >
              {approval.status === 'approved' ? (
                <Check className="w-4 h-4" />
              ) : approval.status === 'rejected' ? (
                <X className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
            </div>
            {index < approvals.length - 1 && (
              <div className="flex-1 w-px bg-zinc-200 mt-2 min-h-[20px]" />
            )}
          </div>
          <div className="flex-1 pb-4">
            <div className="flex items-center gap-2">
              <span className="font-medium text-zinc-800">{approval.approverName}</span>
              <span className="text-xs text-zinc-500">第 {approval.level} 级审批</span>
            </div>
            <div className="text-sm text-zinc-500 mt-0.5">
              {approval.status === 'pending'
                ? '等待审批'
                : approval.approvedAt
                ? format(new Date(approval.approvedAt), 'yyyy-MM-dd HH:mm')
                : ''}
            </div>
            {approval.comment && (
              <div className="mt-2 text-sm text-zinc-600 bg-zinc-50 rounded-lg px-3 py-2">
                {approval.comment}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
