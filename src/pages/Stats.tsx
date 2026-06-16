import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { BarChart3, TrendingUp, Users, Calendar } from 'lucide-react';
import api from '@/lib/api';
import type { LeaveStats, AttendanceStats } from '../../shared/types';

const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#6b7280'];

export default function Stats() {
  const [leaveStats, setLeaveStats] = useState<LeaveStats[]>([]);
  const [attendanceStats, setAttendanceStats] = useState<AttendanceStats | null>(null);

  useEffect(() => {
    const load = async () => {
      const [ls, as] = await Promise.all([api.stats.leave(), api.stats.attendance()]);
      setLeaveStats(ls);
      setAttendanceStats(as);
    };
    load();
  }, []);

  const pieData = attendanceStats
    ? [
        { name: '正常', value: attendanceStats.normalDays },
        { name: '迟到/早退', value: attendanceStats.lateDays + attendanceStats.earlyDays },
        { name: '缺勤', value: attendanceStats.absentDays },
        { name: '请假', value: attendanceStats.leaveDays },
      ]
    : [];

  const lineData = [
    { month: '1月', rate: 98.5 },
    { month: '2月', rate: 97.2 },
    { month: '3月', rate: 99.1 },
    { month: '4月', rate: 96.8 },
    { month: '5月', rate: 98.3 },
    { month: '6月', rate: attendanceStats?.attendanceRate || 95.5 },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-800">统计报表</h1>
        <p className="text-sm text-zinc-500 mt-1">查看请假和考勤统计数据</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">本月应出勤</p>
              <p className="text-2xl font-bold text-zinc-800">
                {attendanceStats?.totalWorkDays || 0}
                <span className="text-sm font-normal text-zinc-500 ml-1">天</span>
              </p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">出勤率</p>
              <p className="text-2xl font-bold text-zinc-800">
                {attendanceStats?.attendanceRate || 0}
                <span className="text-sm font-normal text-zinc-500 ml-1">%</span>
              </p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">请假总天数</p>
              <p className="text-2xl font-bold text-zinc-800">
                {leaveStats.reduce((s, l) => s + l.totalDays, 0)}
                <span className="text-sm font-normal text-zinc-500 ml-1">天</span>
              </p>
            </div>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">请假次数</p>
              <p className="text-2xl font-bold text-zinc-800">
                {leaveStats.reduce((s, l) => s + l.count, 0)}
                <span className="text-sm font-normal text-zinc-500 ml-1">次</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-zinc-800 mb-4">请假统计（按类型）</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leaveStats} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="leaveTypeName" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #f1f5f9',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  }}
                />
                <Legend />
                <Bar dataKey="totalDays" name="天数" fill="#2e6398" radius={[6, 6, 0, 0]} />
                <Bar dataKey="count" name="次数" fill="#74a3cb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-zinc-800 mb-4">本月考勤分布</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #f1f5f9',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold text-zinc-800 mb-4">出勤率趋势</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis domain={[90, 100]} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, '出勤率']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #f1f5f9',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="rate"
                  name="出勤率"
                  stroke="#2e6398"
                  strokeWidth={3}
                  dot={{ fill: '#2e6398', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
