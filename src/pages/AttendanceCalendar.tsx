import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  addMonths,
  subMonths,
  getDay,
  isSameMonth,
  isToday,
} from 'date-fns';
import api from '@/lib/api';
import type { AttendanceRecord, AttendanceStatus } from '../../shared/types';
import { attendanceStatusLabel } from '../../shared/utils';

const statusColors: Record<AttendanceStatus, string> = {
  normal: 'bg-emerald-500',
  late: 'bg-amber-500',
  early: 'bg-amber-500',
  absent: 'bg-red-500',
  leave: 'bg-blue-500',
  weekend: 'bg-zinc-200',
  holiday: 'bg-zinc-200',
};

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

export default function AttendanceCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    const load = async () => {
      const rs = await api.attendance.calendar(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1
      );
      setRecords(rs);
    };
    load();
  }, [currentDate]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const startPadding = getDay(monthStart);

  const getRecordForDate = (dateStr: string): AttendanceRecord | undefined => {
    return records.find((r) => r.date === dateStr);
  };

  const stats = {
    normal: records.filter((r) => r.status === 'normal').length,
    late: records.filter((r) => r.status === 'late' || r.status === 'early').length,
    absent: records.filter((r) => r.status === 'absent').length,
    leave: records.filter((r) => r.status === 'leave').length,
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-800">考勤日历</h1>
        <p className="text-sm text-zinc-500 mt-1">按月查看考勤情况</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-600"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-600" />
            <h2 className="text-xl font-semibold text-zinc-800">
              {format(currentDate, 'yyyy年 MM月')}
            </h2>
          </div>
          <button
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-600"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {weekDays.map((day) => (
            <div
              key={day}
              className="text-center text-sm font-medium text-zinc-500 py-2"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: startPadding }).map((_, i) => (
            <div key={`pad-${i}`} className="aspect-square" />
          ))}
          {days.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const record = getRecordForDate(dateStr);
            const status = record?.status || 'normal';
            const statusColor = statusColors[status];
            return (
              <div
                key={dateStr}
                className={`aspect-square rounded-lg p-2 border transition ${
                  isToday(day) ? 'border-primary-400 ring-2 ring-primary-100' : 'border-zinc-100'
                } ${!isSameMonth(day, currentDate) ? 'opacity-40' : ''}`}
              >
                <div className="flex items-start justify-between">
                  <span className={`text-sm ${isToday(day) ? 'text-primary-600 font-semibold' : 'text-zinc-700'}`}>
                    {format(day, 'd')}
                  </span>
                  <div className={`w-2.5 h-2.5 rounded-full ${statusColor}`} />
                </div>
                {record && (
                  <div className="mt-1 text-xs text-zinc-500 space-y-0.5">
                    {record.checkIn && <div>上 {record.checkIn}</div>}
                    {record.checkOut && <div>下 {record.checkOut}</div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-6 mt-6 pt-6 border-t border-zinc-100">
          {(['normal', 'late', 'absent', 'leave', 'weekend'] as AttendanceStatus[]).map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${statusColors[s]}`} />
              <span className="text-sm text-zinc-600">{attendanceStatusLabel(s)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-emerald-600">{stats.normal}</p>
          <p className="text-sm text-zinc-500 mt-1">正常出勤</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-amber-600">{stats.late}</p>
          <p className="text-sm text-zinc-500 mt-1">迟到/早退</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-red-600">{stats.absent}</p>
          <p className="text-sm text-zinc-500 mt-1">缺勤</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-bold text-blue-600">{stats.leave}</p>
          <p className="text-sm text-zinc-500 mt-1">请假</p>
        </div>
      </div>
    </div>
  );
}
