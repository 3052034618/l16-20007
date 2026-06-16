import { useEffect, useState } from 'react';
import { Gift, History, ArrowDown, ArrowUp, Snowflake, RefreshCw, Settings } from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';
import type { LeaveQuota, QuotaLog, LeaveType } from '../../shared/types';
import { leaveTypeLabel, getLeaveTypeColor } from '../../shared/utils';

const quotaLogTypeLabels: Record<string, string> = {
  freeze: '冻结',
  deduct: '扣减',
  unfreeze: '解冻',
  reset: '重置',
  adjust: '调整',
};

export default function Quota() {
  const [quotas, setQuotas] = useState<LeaveQuota[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [logs, setLogs] = useState<QuotaLog[]>([]);

  useEffect(() => {
    const load = async () => {
      const [qs, ts, ls] = await Promise.all([
        api.leave.quotas(),
        api.leave.types(),
        api.leave.logs(),
      ]);
      setQuotas(qs);
      setLeaveTypes(ts);
      setLogs(ls);
    };
    load();
  }, []);

  const getQuotaLogIcon = (type: string) => {
    switch (type) {
      case 'freeze':
        return <Snowflake className="w-4 h-4 text-amber-600" />;
      case 'deduct':
        return <ArrowDown className="w-4 h-4 text-red-600" />;
      case 'unfreeze':
        return <ArrowUp className="w-4 h-4 text-emerald-600" />;
      case 'reset':
        return <RefreshCw className="w-4 h-4 text-blue-600" />;
      default:
        return <Settings className="w-4 h-4 text-zinc-600" />;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-800">假期额度</h1>
        <p className="text-sm text-zinc-500 mt-1">查看你的各类假期余额和使用记录</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {quotas.map((quota) => {
          const type = leaveTypes.find((t) => t.id === quota.leaveTypeId);
          const percent = quota.total > 0 ? (quota.used / quota.total) * 100 : 0;
          return (
            <div key={quota.id} className="card card-hover p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: getLeaveTypeColor(type?.code || '') + '20', color: getLeaveTypeColor(type?.code || '') }}
                  >
                    <Gift className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-800">{type?.name || leaveTypeLabel(type?.code || '')}</h3>
                    <p className="text-xs text-zinc-500">年度总额 {quota.total} 天</p>
                  </div>
                </div>
              </div>
              <div className="mb-3">
                <div className="flex items-end justify-between mb-1.5">
                  <span className="text-3xl font-bold text-zinc-800">
                    {quota.remaining}
                    <span className="text-sm font-normal text-zinc-500 ml-1">天</span>
                  </span>
                  <div className="text-right text-sm">
                    <span className="text-zinc-500">已用</span>
                    <span className="font-medium text-zinc-700 ml-1">{quota.used}</span>
                    {quota.frozen > 0 && (
                      <>
                        <span className="text-zinc-400 mx-1">/</span>
                        <span className="text-amber-600">冻结{quota.frozen}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${percent}%`,
                      backgroundColor: getLeaveTypeColor(type?.code || ''),
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="flex items-center gap-2 p-4 border-b border-zinc-100">
          <History className="w-4 h-4 text-zinc-400" />
          <h3 className="font-semibold text-zinc-800">额度变更流水</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>时间</th>
                <th>类型</th>
                <th>假期</th>
                <th>变动</th>
                <th>备注</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const quota = quotas.find((q) => q.id === log.quotaId);
                const type = leaveTypes.find((t) => t.id === quota?.leaveTypeId);
                return (
                  <tr key={log.id}>
                    <td className="text-zinc-500 text-sm">
                      {format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm')}
                    </td>
                    <td>
                      <span className="inline-flex items-center gap-1.5">
                        {getQuotaLogIcon(log.type)}
                        <span className="text-sm text-zinc-700">{quotaLogTypeLabels[log.type] || log.type}</span>
                      </span>
                    </td>
                    <td className="text-zinc-700">{type?.name || '-'}</td>
                    <td className={`font-medium ${log.type === 'deduct' || log.type === 'freeze' ? 'text-red-600' : 'text-emerald-600'}`}>
                      {log.type === 'deduct' || log.type === 'freeze' ? '-' : '+'}
                      {log.amount} 天
                    </td>
                    <td className="text-zinc-600 text-sm">{log.remark || '-'}</td>
                  </tr>
                );
              })}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-zinc-400">
                    暂无变更记录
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
