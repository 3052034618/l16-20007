import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, Send, AlertCircle, Gift } from 'lucide-react';
import api from '@/lib/api';
import { calculateLeaveDays } from '../../shared/utils';
import type { LeaveType, LeaveQuota, Holiday } from '../../shared/types';
import { leaveTypeLabel, getLeaveTypeColor } from '../../shared/utils';

export default function LeaveApply() {
  const navigate = useNavigate();
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [quotas, setQuotas] = useState<LeaveQuota[]>([]);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [leaveTypeId, setLeaveTypeId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [types, qs, hs] = await Promise.all([
        api.leave.types(),
        api.leave.quotas(),
        api.holidays.list(),
      ]);
      setLeaveTypes(types);
      setQuotas(qs);
      setHolidays(hs);
      if (types.length > 0) setLeaveTypeId(types[0].id);
    };
    load();
  }, []);

  const actualDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    return calculateLeaveDays({ startDate, endDate, startTime, endTime, holidays });
  }, [startDate, endDate, startTime, endTime, holidays]);

  const selectedType = leaveTypes.find((t) => t.id === leaveTypeId);
  const selectedQuota = quotas.find((q) => q.leaveTypeId === leaveTypeId);

  const handleSubmit = async () => {
    if (!leaveTypeId || !startDate || !endDate || !reason) return;
    setSubmitting(true);
    try {
      await api.leave.apply({
        leaveTypeId,
        leaveTypeName: selectedType?.name,
        leaveTypeCode: selectedType?.code,
        startDate,
        endDate,
        startTime,
        endTime,
        actualDays,
        reason,
      });
      navigate('/leave/my');
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = leaveTypeId && startDate && endDate && reason && actualDays > 0;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-800">请假申请</h1>
        <p className="text-sm text-zinc-500 mt-1">填写请假信息并提交审批</p>
      </div>

      <div className="card p-6 space-y-6">
        <div>
          <label className="label">假期类型</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {leaveTypes.map((type) => {
              const quota = quotas.find((q) => q.leaveTypeId === type.id);
              const selected = leaveTypeId === type.id;
              return (
                <button
                  key={type.id}
                  onClick={() => setLeaveTypeId(type.id)}
                  className={`p-4 rounded-xl border-2 text-left transition ${
                    selected
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-zinc-100 hover:border-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getLeaveTypeColor(type.code) }}
                    />
                    <span className="font-medium text-sm text-zinc-800">{type.name}</span>
                  </div>
                  <div className="text-xs text-zinc-500">
                    剩余 {quota?.remaining || 0}/{type.annualQuota} 天
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">开始日期</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="label">开始时间</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="label">结束日期</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="label">结束时间</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="input"
            />
          </div>
        </div>

        {actualDays > 0 && (
          <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4">
            <div className="flex items-center gap-2 text-emerald-700">
              <CalendarClock className="w-4 h-4" />
              <span className="font-medium">
                有效请假天数：{actualDays} 天
                {actualDays < 1 && `（${Math.round(actualDays * 9)}小时）`}
              </span>
            </div>
            <p className="text-xs text-emerald-600 mt-1">已自动扣除周末和节假日</p>
          </div>
        )}

        {selectedQuota && actualDays > 0 && (
          <div className="bg-amber-50 border border-amber-100 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-amber-700">
              <Gift className="w-4 h-4" />
              <span className="font-medium">额度提示</span>
            </div>
            <div className="text-sm text-amber-700 space-y-1">
              <div>当前{leaveTypeLabel(selectedType?.code || '')}余额：{selectedQuota.remaining} 天</div>
              <div>
                将冻结：<span className="font-semibold">{actualDays} 天</span>
              </div>
              {actualDays > selectedQuota.remaining && (
                <div className="flex items-center gap-1 text-red-600 pt-1">
                  <AlertCircle className="w-4 h-4" />
                  <span>额度不足，超出部分将按事假处理</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div>
          <label className="label">请假事由</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={4}
            placeholder="请详细说明请假原因..."
            className="input resize-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100">
          <button onClick={() => navigate(-1)} className="btn-outline">
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || submitting}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {submitting ? '提交中...' : '提交申请'}
          </button>
        </div>
      </div>
    </div>
  );
}
