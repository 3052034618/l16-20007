import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarClock, User, FileText, Gift } from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';
import { LeaveStatusBadge } from '@/components/StatusBadge';
import { ApprovalTimeline } from '@/components/ApprovalTimeline';
import type { LeaveApplication } from '../../shared/types';

export default function LeaveDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [application, setApplication] = useState<LeaveApplication | null>(null);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      const data = await api.leave.application(id);
      setApplication(data);
    };
    load();
  }, [id]);

  if (!application) {
    return <div className="text-center py-12 text-zinc-400">加载中...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="btn-ghost mb-4 -ml-2">
        <ArrowLeft className="w-4 h-4" />
        返回
      </button>

      <div className="card p-6 mb-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-zinc-800">{application.leaveTypeName}申请</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-zinc-500">
              <span className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {application.applicantName}
              </span>
              <span className="flex items-center gap-1">
                <FileText className="w-4 h-4" />
                申请编号：{application.id}
              </span>
            </div>
          </div>
          <LeaveStatusBadge status={application.status} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-y border-zinc-100">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">请假时间</p>
              <p className="font-medium text-zinc-800">
                {application.startDate} ~ {application.endDate}
              </p>
              <p className="text-sm text-zinc-500">
                {application.startTime} - {application.endTime}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">请假天数</p>
              <p className="font-medium text-zinc-800 text-xl">
                {application.actualDays} <span className="text-sm font-normal">天</span>
              </p>
              <p className="text-sm text-zinc-500">申请时间：{format(new Date(application.createdAt), 'yyyy-MM-dd HH:mm')}</p>
            </div>
          </div>
        </div>

        <div className="pt-6">
          <p className="text-xs text-zinc-500 mb-2">请假事由</p>
          <p className="text-zinc-700 leading-relaxed">{application.reason}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-zinc-800 mb-4">审批流程</h3>
          <ApprovalTimeline approvals={application.approvals} />
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-zinc-800 mb-4">额度变化</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-amber-50 rounded-lg">
              <span className="text-sm text-zinc-600">冻结额度</span>
              <span className="font-medium text-amber-700">-{application.actualDays} 天</span>
            </div>
            {application.status === 'approved' && (
              <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                <span className="text-sm text-zinc-600">扣减额度</span>
                <span className="font-medium text-red-700">-{application.actualDays} 天</span>
              </div>
            )}
            {application.status === 'rejected' && (
              <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
                <span className="text-sm text-zinc-600">解冻额度</span>
                <span className="font-medium text-emerald-700">+{application.actualDays} 天</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
