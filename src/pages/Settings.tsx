import { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Save, Clock, User, Bell } from 'lucide-react';
import api from '@/lib/api';

export default function Settings() {
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const data = await api.settings.get();
      setSettings(data);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.settings.update(settings);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-zinc-800">系统设置</h1>
        <p className="text-sm text-zinc-500 mt-1">配置系统参数和偏好设置</p>
      </div>

      <div className="space-y-6">
        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-primary-600" />
            <h3 className="font-semibold text-zinc-800">考勤时间设置</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">上班时间</label>
              <input
                type="time"
                value={(settings.workStartTime as string) || '09:00'}
                onChange={(e) => setSettings({ ...settings, workStartTime: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">下班时间</label>
              <input
                type="time"
                value={(settings.workEndTime as string) || '18:00'}
                onChange={(e) => setSettings({ ...settings, workEndTime: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">迟到阈值（分钟）</label>
              <input
                type="number"
                value={(settings.lateThreshold as number) || 10}
                onChange={(e) => setSettings({ ...settings, lateThreshold: Number(e.target.value) })}
                className="input"
              />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-primary-600" />
            <h3 className="font-semibold text-zinc-800">通知设置</h3>
          </div>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 rounded-lg hover:bg-zinc-50 cursor-pointer">
              <div>
                <p className="font-medium text-zinc-800">审批提醒</p>
                <p className="text-sm text-zinc-500">有新的待审批申请时通知</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded" />
            </label>
            <label className="flex items-center justify-between p-3 rounded-lg hover:bg-zinc-50 cursor-pointer">
              <div>
                <p className="font-medium text-zinc-800">考勤异常提醒</p>
                <p className="text-sm text-zinc-500">产生考勤异常时通知</p>
              </div>
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded" />
            </label>
            <label className="flex items-center justify-between p-3 rounded-lg hover:bg-zinc-50 cursor-pointer">
              <div>
                <p className="font-medium text-zinc-800">假期额度预警</p>
                <p className="text-sm text-zinc-500">假期额度不足时提醒</p>
              </div>
              <input type="checkbox" className="w-5 h-5 rounded" />
            </label>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-primary-600" />
            <h3 className="font-semibold text-zinc-800">个人偏好</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">界面语言</label>
              <select className="input">
                <option>简体中文</option>
                <option>English</option>
              </select>
            </div>
            <div>
              <label className="label">日期格式</label>
              <select className="input">
                <option>YYYY-MM-DD</option>
                <option>DD/MM/YYYY</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button className="btn-outline">重置</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            <Save className="w-4 h-4" />
            {saving ? '保存中...' : '保存设置'}
          </button>
        </div>
      </div>
    </div>
  );
}
