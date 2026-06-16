import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Filter, Eye } from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { LeaveStatusBadge } from '@/components/StatusBadge';
import type { LeaveApplication, LeaveApplicationStatus } from '../../shared/types';

export default function LeaveMy() {
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const [applications, setApplications] = useState<LeaveApplication[]>([]);
  const [filter, setFilter] = useState<LeaveApplicationStatus | 'all'>('all');

  useEffect(() => {
    const load = async () => {
      const data = await api.leave.applications({ userId: currentUser?.id });
      setApplications(data);
    };
    load();
  }, [currentUser?.id]);

  const filtered = filter === 'all' ? applications : applications.filter((a) => a.status === filter);

  const filters: { key: LeaveApplicationStatus | 'all'; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '审批中' },
    { key: 'approved', label: '已通过' },
    { key: 'rejected', label: '已拒绝' },
    { key: 'cancelled', label: '已取消' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-800">我的请假</h1>
          <p className="text-sm text-zinc-500 mt-1">查看和管理你的请假申请</p>
        </div>
        <button onClick={() => navigate('/leave/apply')} className="btn-primary">
          <Plus className="w-4 h-4" />
          新建申请
        </button>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 p-4 border-b border-zinc-100">
          <Filter className="w-4 h-4 text-zinc-400" />
          <div className="flex gap-1 flex-wrap">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-sm transition ${
                  filter === f.key
                    ? 'bg-primary-100 text-primary-700 font-medium'
                    : 'text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>假期类型</th>
                <th>时间范围</th>
                <th>天数</th>
                <th>事由</th>
                <th>申请时间</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr key={app.id}>
                  <td>
                    <span className="font-medium text-zinc-800">{app.leaveTypeName}</span>
                  </td>
                  <td className="text-zinc-600">
                    <div>{app.startDate} ~ {app.endDate}</div>
                    <div className="text-xs text-zinc-400">{app.startTime} - {app.endTime}</div>
                  </td>
                  <td className="font-medium text-zinc-800">{app.actualDays} 天</td>
                  <td className="text-zinc-600 max-w-[200px] truncate">{app.reason}</td>
                  <td className="text-zinc-500 text-sm">
                    {format(new Date(app.createdAt), 'yyyy-MM-dd HH:mm')}
                  </td>
                  <td>
                    <LeaveStatusBadge status={app.status} />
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
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-zinc-400">
                    暂无请假记录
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
