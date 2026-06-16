import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, Clock, ClipboardCheck, Eye, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';
import { LeaveStatusBadge, ApprovalStatusBadge } from '@/components/StatusBadge';
import type { LeaveApplication } from '../../shared/types';

export default function ApprovalPending() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<LeaveApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<LeaveApplication | null>(null);
  const [comment, setComment] = useState('');
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await api.approval.pending();
    setApplications(data);
  };

  const openDialog = (app: LeaveApplication, act: 'approve' | 'reject') => {
    setSelectedApp(app);
    setAction(act);
    setComment('');
  };

  const handleSubmit = async () => {
    if (!selectedApp || !action) return;
    setSubmitting(true);
    try {
      if (action === 'approve') {
        await api.approval.approve(selectedApp.id, comment);
      } else {
        await api.approval.reject(selectedApp.id, comment);
      }
      setSelectedApp(null);
      setAction(null);
      load();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-800">待审批</h1>
        <p className="text-sm text-zinc-500 mt-1">处理需要你审批的请假申请</p>
      </div>

      <div className="space-y-4">
        {applications.map((app) => {
          const myApproval = app.approvals.find((a) => a.status === 'pending');
          return (
            <div key={app.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center flex-shrink-0">
                    <ClipboardCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-zinc-800">{app.applicantName}</h3>
                      <LeaveStatusBadge status={app.status} />
                    </div>
                    <p className="text-sm text-zinc-600">
                      {app.leaveTypeName} · {app.startDate} ~ {app.endDate} · {app.actualDays} 天
                    </p>
                    <p className="text-sm text-zinc-500 mt-1 line-clamp-1">事由：{app.reason}</p>
                    <div className="flex items-center gap-3 mt-3">
                      {app.approvals.map((ap) => (
                        <div key={ap.id} className="flex items-center gap-1.5">
                          <ApprovalStatusBadge status={ap.status} />
                          <span className="text-xs text-zinc-500">{ap.approverName}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/leave/${app.id}`)}
                    className="btn-ghost"
                  >
                    <Eye className="w-4 h-4" />
                    详情
                  </button>
                  <button
                    onClick={() => openDialog(app, 'reject')}
                    className="btn-danger"
                  >
                    <X className="w-4 h-4" />
                    拒绝
                  </button>
                  <button
                    onClick={() => openDialog(app, 'approve')}
                    className="btn-success"
                  >
                    <Check className="w-4 h-4" />
                    通过
                  </button>
                </div>
              </div>
              {myApproval && (
                <div className="mt-4 pt-4 border-t border-zinc-100 flex items-center gap-2 text-sm text-amber-600">
                  <Clock className="w-4 h-4" />
                  等待你的审批
                </div>
              )}
            </div>
          );
        })}
        {applications.length === 0 && (
          <div className="card p-12 text-center text-zinc-400">
            <ClipboardCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>暂无待审批申请</p>
          </div>
        )}
      </div>

      {selectedApp && action && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in-up">
            <h3 className="text-lg font-semibold text-zinc-800 mb-1">
              {action === 'approve' ? '通过申请' : '拒绝申请'}
            </h3>
            <p className="text-sm text-zinc-500 mb-4">
              {selectedApp.applicantName} 的 {selectedApp.leaveTypeName}申请
            </p>
            <div>
              <label className="label">审批意见</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                placeholder={action === 'approve' ? '请输入审批意见（可选）' : '请输入拒绝原因'}
                className="input resize-none"
              />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setSelectedApp(null)} className="btn-outline">
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className={action === 'approve' ? 'btn-success' : 'btn-danger'}
              >
                <MessageSquare className="w-4 h-4" />
                {submitting ? '提交中...' : (action === 'approve' ? '确认通过' : '确认拒绝')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
