import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  ClipboardCheck,
  AlertTriangle,
  MapPin,
  Gift,
  Clock,
  CheckSquare,
  FileEdit,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { AttendanceStatusBadge } from '@/components/StatusBadge';
import type { LeaveQuota, AttendanceRecord } from '../../shared/types';

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const [quotas, setQuotas] = useState<LeaveQuota[]>([]);
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [attendanceStats, setAttendanceStats] = useState<{ attendanceRate: number; normalDays: number } | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [exceptions, setExceptions] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const [qs, rs, ss, as, es] = await Promise.all([
        api.leave.quotas(),
        api.attendance.records(),
        api.stats.attendance(),
        api.approval.pending(),
        api.attendance.exceptions(),
      ]);
      setQuotas(qs);
      const today = format(new Date(), 'yyyy-MM-dd');
      setTodayRecord(rs.find((r) => r.date === today) || null);
      setAttendanceStats(ss);
      setPendingCount(as.length);
      setExceptions(es.filter((e) => !e.resolved));
    };
    load();
  }, []);

  const annualQuota = quotas.find((q) => q.leaveTypeId === 'lt001' || q.leaveTypeId === 'lt1');

  const handleCheckin = async () => {
    await api.attendance.checkin(todayRecord?.checkIn ? 'checkout' : 'checkin');
    const rs = await api.attendance.records();
    const today = format(new Date(), 'yyyy-MM-dd');
    setTodayRecord(rs.find((r) => r.date === today) || null);
  };

  const quickActions = [
    { label: '请假申请', icon: CalendarClock, path: '/leave/apply', color: 'from-blue-500 to-blue-700' },
    { label: '补卡申请', icon: FileEdit, path: '/attendance/exception', color: 'from-amber-500 to-amber-700' },
    { label: '我的假期', icon: Calendar, path: '/leave/my', color: 'from-emerald-500 to-emerald-700' },
    { label: '考勤日历', icon: MapPin, path: '/attendance/calendar', color: 'from-purple-500 to-purple-700' },
  ];

  const activities = [
    { time: '10:30', title: '提交了年假申请', type: 'leave' },
    { time: '09:05', title: '上班打卡成功', type: 'checkin' },
    { time: '昨天', title: '李四审批通过了你的病假申请', type: 'approval' },
    { time: '昨天', title: '下班打卡 18:32', type: 'checkin' },
  ];

  const [todos, setTodos] = useState([
    { id: 1, title: '处理待审批请假申请', count: pendingCount, done: false },
    { id: 2, title: '补卡申请 - 6月12日漏打卡', count: 1, done: false },
    { id: 3, title: '查看本月考勤统计', count: 0, done: false },
  ]);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary-700 via-primary-600 to-primary-800 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-primary-100 text-sm">
              {format(new Date(), 'yyyy年MM月dd日 EEEE')}
            </p>
            <h2 className="text-2xl font-bold mt-1">你好，{currentUser?.name}</h2>
            <p className="text-primary-100 mt-2">今天工作顺利！</p>
            <div className="mt-4 flex items-center gap-3">
              <AttendanceStatusBadge status={todayRecord?.status || 'normal'} />
              {todayRecord?.checkIn && (
                <span className="text-sm text-primary-100">上班：{todayRecord.checkIn}</span>
              )}
              {todayRecord?.checkOut && (
                <span className="text-sm text-primary-100">下班：{todayRecord.checkOut}</span>
              )}
            </div>
          </div>
          <button
            onClick={handleCheckin}
            className="bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 rounded-xl px-6 py-4 text-center transition"
          >
            <MapPin className="w-8 h-8 mx-auto mb-1" />
            <div className="font-semibold">{todayRecord?.checkIn && !todayRecord?.checkOut ? '下班打卡' : '上班打卡'}</div>
            <div className="text-xs text-primary-100 mt-0.5">
              {format(new Date(), 'HH:mm')}
            </div>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card card-hover p-5 animate-fade-in-up stagger-1">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">年假剩余</p>
              <p className="text-2xl font-bold text-zinc-800">
                {annualQuota?.remaining || 0}
                <span className="text-sm font-normal text-zinc-500 ml-1">天</span>
              </p>
            </div>
          </div>
        </div>

        <div className="card card-hover p-5 animate-fade-in-up stagger-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">本月出勤</p>
              <p className="text-2xl font-bold text-zinc-800">
                {attendanceStats?.normalDays || 0}
                <span className="text-sm font-normal text-zinc-500 ml-1">天</span>
              </p>
            </div>
          </div>
        </div>

        <div className="card card-hover p-5 animate-fade-in-up stagger-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">待审批</p>
              <p className="text-2xl font-bold text-zinc-800">
                {pendingCount}
                <span className="text-sm font-normal text-zinc-500 ml-1">条</span>
              </p>
            </div>
          </div>
        </div>

        <div className="card card-hover p-5 animate-fade-in-up stagger-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-red-100 text-red-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-zinc-500">考勤异常</p>
              <p className="text-2xl font-bold text-zinc-800">
                {exceptions.length}
                <span className="text-sm font-normal text-zinc-500 ml-1">条</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5 animate-fade-in-up stagger-1">
          <h3 className="font-semibold text-zinc-800 mb-4">快捷操作</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  onClick={() => navigate(action.path)}
                  className={`bg-gradient-to-br ${action.color} rounded-xl p-4 text-white text-left hover:opacity-90 transition`}
                >
                  <Icon className="w-6 h-6 mb-2" />
                  <div className="font-medium text-sm">{action.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card p-5 animate-fade-in-up stagger-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-zinc-800">最近动态</h3>
            <button className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
              查看全部 <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-4">
            {activities.map((act, idx) => (
              <div key={idx} className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center flex-shrink-0">
                  {act.type === 'checkin' ? (
                    <MapPin className="w-4 h-4 text-emerald-600" />
                  ) : act.type === 'leave' ? (
                    <CalendarClock className="w-4 h-4 text-blue-600" />
                  ) : (
                    <ClipboardCheck className="w-4 h-4 text-amber-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-zinc-700">{act.title}</p>
                  <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {act.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 animate-fade-in-up stagger-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-zinc-800">待办事项</h3>
            <span className="text-xs text-zinc-500">{todos.filter((t) => !t.done).length} 项待处理</span>
          </div>
          <div className="space-y-2">
            {todos.map((todo) => (
              <div
                key={todo.id}
                onClick={() => setTodos(todos.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)))}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-50 transition cursor-pointer"
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    todo.done ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-300'
                  }`}
                >
                  {todo.done ? <CheckSquare className="w-3 h-3 text-white" /> : null}
                </div>
                <span className={`flex-1 text-sm ${todo.done ? 'text-zinc-400 line-through' : 'text-zinc-700'}`}>
                  {todo.title}
                </span>
                {todo.count > 0 && (
                  <span className="badge-warning">{todo.count}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
