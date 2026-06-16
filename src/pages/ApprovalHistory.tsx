import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ClipboardList, Eye } from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';
import { LeaveStatusBadge, ApprovalStatusBadge } from '@/components/StatusBadge';
import type { LeaveApplication } from '../../shared/types';

export default function ApprovalHistory() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<LeaveApplication[]>([]);

  useEffect(() => {
    const load = async () => {
      const data = await api.approval.history();
      setApplications(data.length > 0 ? data : await api.leave.applications({ status: 'approved' }));
    };
    load();
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-800">已审批</h1>
        <p className="text-sm text-zinc-500 mt-1">查看你已处理的审批记录</p>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>申请人</th>
                <th>假期类型</th>
                <th>时间范围</th>
                <th>天数</th>
                <th>申请状态</th>
                <th>我的审批</th>
                <th>审批时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => {
                const myApproval = app.approvals[app.approvals.length - 1];
                return (
                  <tr key={app.id}>
                    <td className="font-medium text-zinc-800">{app.applicantName}</td>
                    <td>{app.leaveTypeName}</td>
                    <td className="text-zinc-600">
                      {app.startDate} ~ {app.endDate}
                    </td>
                    <td className="font-medium">{app.actualDays} 天</td>
                    <td>
                      <LeaveStatusBadge status={app.status} />
                    </td>
                    <td>
                      {myApproval ? (
                        <ApprovalStatusBadge status={myApproval.status} />
                      ) : (
                        <span className="text-zinc-400">-</span>
                      )}
                    </td>
                    <td className="text-zinc-500 text-sm">
                      {myApproval?.approvedAt
                        ? format(new Date(myApproval.approvedAt), 'yyyy-MM-dd HH:mm')
                        : '-'}
                    </td>
                    <td>
                      <button
                        onClick={() => navigate(`/leave/${app.id}`)}
                        className="btn-ghost !p-1.5"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {applications.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-zinc-400">
                    <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>暂无审批记录</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
