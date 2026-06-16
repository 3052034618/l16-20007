import { useEffect, useState } from 'react';
import { AlertTriangle, FileEdit, Link2, Send, X, Filter } from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';
import { ExceptionTypeBadge } from '@/components/StatusBadge';
import type { AttendanceException, AttendanceExceptionType } from '../../shared/types';
import { formatMinutes, exceptionTypeLabel } from '../../shared/utils';

export default function AttendanceException() {
  const [exceptions, setExceptions] = useState<AttendanceException[]>([]);
  const [filter, setFilter] = useState<'all' | 'resolved' | 'unresolved'>('all');
  const [makeupOpen, setMakeupOpen] = useState(false);
  const [selectedException, setSelectedException] = useState<AttendanceException | null>(null);
  const [actualTime, setActualTime] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await api.attendance.exceptions();
    setExceptions(data);
  };

  const filtered = exceptions.filter((e) => {
    if (filter === 'resolved') return e.resolved;
    if (filter === 'unresolved') return !e.resolved;
    return true;
  });

  const openMakeup = (ex: AttendanceException) => {
    setSelectedException(ex);
    setActualTime(ex.type === 'miss_checkin' ? '09:00' : '18:00');
    setReason('');
    setMakeupOpen(true);
  };

  const handleMakeup = async () => {
    if (!selectedException || !actualTime || !reason) return;
    setSubmitting(true);
    try {
      await api.attendance.makeup({
        exceptionId: selectedException.id,
        date: selectedException.date,
        missedType: selectedException.type === 'miss_checkin' ? 'checkin' : 'checkout',
        actualTime,
        reason,
      });
      setMakeupOpen(false);
      load();
    } finally {
      setSubmitting(false);
    }
  };

  const filters = [
    { key: 'all' as const, label: '全部' },
    { key: 'unresolved' as const, label: '待处理' },
    { key: 'resolved' as const, label: '已处理' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-800">考勤异常</h1>
        <p className="text-sm text-zinc-500 mt-1">处理考勤异常记录，申请补卡或关联请假单</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 p-4 border-b border-zinc-100">
          <Filter className="w-4 h-4 text-zinc-400" />
          <div className="flex gap-1">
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
                <th>日期</th>
                <th>异常类型</th>
                <th>时长</th>
                <th>状态</th>
                <th>备注</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ex) => (
                <tr key={ex.id}>
                  <td className="font-medium text-zinc-800">{ex.date}</td>
                  <td>
                    <ExceptionTypeBadge type={ex.type} />
                  </td>
                  <td className="text-zinc-600">
                    {ex.minutes > 0 ? formatMinutes(ex.minutes) : '-'}
                  </td>
                  <td>
                    <span className={ex.resolved ? 'badge-success' : 'badge-warning'}>
                      {ex.resolved ? '已处理' : '待处理'}
                    </span>
                  </td>
                  <td className="text-zinc-600 text-sm max-w-[200px]">
                    {ex.remark || '-'}
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {!ex.resolved && (
                        <>
                          {ex.type === 'late' || ex.type === 'early_leave' || ex.type === 'absent' ? (
                            <button className="btn-outline !py-1 !px-2 text-xs">
                              <Link2 className="w-3 h-3" />
                              关联请假
                            </button>
                          ) : null}
                          {(ex.type === 'miss_checkin' || ex.type === 'miss_checkout') && (
                            <button
                              onClick={() => openMakeup(ex)}
                              className="btn-primary !py-1 !px-2 text-xs"
                            >
                              <FileEdit className="w-3 h-3" />
                              申请补卡
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-zinc-400">
                    <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>暂无异常记录</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {makeupOpen && selectedException && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-zinc-800">申请补卡</h3>
              <button
                onClick={() => setMakeupOpen(false)}
                className="p-1 rounded-lg hover:bg-zinc-100 text-zinc-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-zinc-50 rounded-lg space-y-1">
                <div className="text-sm text-zinc-600">
                  <span className="text-zinc-500">日期：</span>
                  {selectedException.date}
                </div>
                <div className="text-sm text-zinc-600">
                  <span className="text-zinc-500">类型：</span>
                  {exceptionTypeLabel(selectedException.type)}
                </div>
              </div>

              <div>
                <label className="label">实际{selectedException.type === 'miss_checkin' ? '上班' : '下班'}时间</label>
                <input
                  type="time"
                  value={actualTime}
                  onChange={(e) => setActualTime(e.target.value)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">补卡原因</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  placeholder="请说明补卡原因..."
                  className="input resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setMakeupOpen(false)} className="btn-outline">
                取消
              </button>
              <button
                onClick={handleMakeup}
                disabled={!actualTime || !reason || submitting}
                className="btn-primary disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submitting ? '提交中...' : '提交申请'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
