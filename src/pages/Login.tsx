import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Building2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import type { UserRole } from '../../shared/types';

interface MockUserOption {
  id: string;
  name: string;
  role: UserRole;
  department: string;
}

const mockUsers: MockUserOption[] = [
  { id: 'u1', name: '张三 - 普通员工', role: 'employee', department: '研发部' },
  { id: 'u2', name: '李四 - 部门经理', role: 'manager', department: '研发部' },
  { id: 'u3', name: '王五 - 人事', role: 'hr', department: '人力资源部' },
  { id: 'u4', name: '赵六 - 系统管理员', role: 'admin', department: '技术部' },
];

const roleLabels: Record<UserRole, string> = {
  employee: '普通员工',
  manager: '部门经理',
  hr: '人事',
  admin: '系统管理员',
};

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [selectedUserId, setSelectedUserId] = useState(mockUsers[0].id);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      await login(selectedUserId);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const selectedUser = mockUsers.find((u) => u.id === selectedUserId);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-primary-950 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-white rounded-2xl shadow-lg flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-9 h-9 text-primary-700" />
          </div>
          <h1 className="text-2xl font-bold text-white">HR 管理系统</h1>
          <p className="text-primary-200 mt-2 text-sm">人事管理 · 考勤打卡 · 请假审批</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 animate-fade-in-up">
          <h2 className="text-xl font-semibold text-zinc-800 mb-1">欢迎登录</h2>
          <p className="text-sm text-zinc-500 mb-6">请选择登录角色</p>

          <div className="space-y-4">
            <div>
              <label className="label">选择用户</label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="input"
              >
                {mockUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedUser && (
              <div className="bg-primary-50 rounded-lg p-4 border border-primary-100">
                <div className="text-sm text-primary-700 font-medium">
                  当前选择：{selectedUser.name.split(' - ')[0]}
                </div>
                <div className="text-xs text-primary-600 mt-1">
                  {selectedUser.department} · {roleLabels[selectedUser.role]}
                </div>
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="btn-primary w-full py-3 text-base"
            >
              <LogIn className="w-5 h-5" />
              {loading ? '登录中...' : '登录系统'}
            </button>
          </div>
        </div>

        <p className="text-center text-primary-300 text-xs mt-6">
          © 2026 HR 管理系统 · All rights reserved
        </p>
      </div>
    </div>
  );
}
