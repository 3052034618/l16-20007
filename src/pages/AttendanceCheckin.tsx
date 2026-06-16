import { useEffect, useState } from 'react';
import { MapPin, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import api from '@/lib/api';
import { AttendanceStatusBadge } from '@/components/StatusBadge';
import type { AttendanceRecord } from '../../shared/types';

export default function AttendanceCheckin() {
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [checkingIn, setCheckingIn] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const rs = await api.attendance.records();
    setRecords(rs);
    const today = format(new Date(), 'yyyy-MM-dd');
    setTodayRecord(rs.find((r) => r.date === today) || null);
  };

  const handleCheckin = async (type: 'checkin' | 'checkout') => {
    setCheckingIn(true);
    try {
      await api.attendance.checkin(type);
      await load();
    } finally {
      setCheckingIn(false);
    }
  };

  const needsCheckin = !todayRecord?.checkIn;
  const needsCheckout = todayRecord?.checkIn && !todayRecord?.checkOut;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-800">考勤打卡</h1>
        <p className="text-sm text-zinc-500 mt-1">
          {format(now, 'yyyy年MM月dd日 EEEE HH:mm:ss')}
        </p>
      </div>

      <div className="card p-8 mb-6">
        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary-400 opacity-20 animate-pulse-ring" />
            <button
              onClick={() => handleCheckin(needsCheckin ? 'checkin' : 'checkout')}
              disabled={checkingIn || (!needsCheckin && !needsCheckout)}
              className={`relative w-52 h-52 rounded-full text-white font-bold text-xl transition-all shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed ${
                needsCheckin
                  ? 'bg-gradient-to-br from-emerald-400 to-emerald-600 hover:from-emerald-500 hover:to-emerald-700'
                  : needsCheckout
                  ? 'bg-gradient-to-br from-primary-400 to-primary-600 hover:from-primary-500 hover:to-primary-700'
                  : 'bg-gradient-to-br from-zinc-400 to-zinc-600'
              }`}
            >
              <MapPin className="w-12 h-12 mx-auto mb-2" />
              <div>
                {needsCheckin ? '上班打卡' : needsCheckout ? '下班打卡' : '已完成'}
              </div>
              <div className="text-sm font-normal opacity-80 mt-1">
                {format(now, 'HH:mm')}
              </div>
            </button>
          </div>

          <div className="flex-1 max-w-sm space-y-4">
            <div className="p-5 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl">
              <div className="flex items-center gap-2 text-emerald-700 mb-2">
                <Clock className="w-4 h-4" />
                <span className="font-medium">上班打卡</span>
              </div>
              <p className="text-2xl font-bold text-emerald-800">
                {todayRecord?.checkIn || '--:--'}
              </p>
              <p className="text-xs text-emerald-600 mt-1">标准时间 09:00</p>
            </div>

            <div className="p-5 bg-gradient-to-br from-primary-50 to-primary-100 rounded-xl">
              <div className="flex items-center gap-2 text-primary-700 mb-2">
                <Clock className="w-4 h-4" />
                <span className="font-medium">下班打卡</span>
              </div>
              <p className="text-2xl font-bold text-primary-800">
                {todayRecord?.checkOut || '--:--'}
              </p>
              <p className="text-xs text-primary-600 mt-1">标准时间 18:00</p>
            </div>

            {todayRecord && (
              <div className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg">
                <span className="text-sm text-zinc-600">今日状态</span>
                <AttendanceStatusBadge status={todayRecord.status} />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 p-4 border-b border-zinc-100">
          <Calendar className="w-4 h-4 text-zinc-400" />
          <h3 className="font-semibold text-zinc-800">最近打卡记录</h3>
        </div>
        <div className="divide-y divide-zinc-50">
          {records.slice(0, 7).map((record) => (
            <div key={record.id} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-zinc-100 text-zinc-600 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-medium text-zinc-800">{record.date}</p>
                  <p className="text-sm text-zinc-500">
                    {record.checkIn || '--:--'} ~ {record.checkOut || '--:--'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-zinc-600">
                  {record.workHours > 0 ? `${record.workHours}h` : '-'}
                </span>
                <AttendanceStatusBadge status={record.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
