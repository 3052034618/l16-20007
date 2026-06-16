import { useState } from 'react';
import { NavLink, useNavigate, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarClock,
  ClipboardCheck,
  Gift,
  MapPin,
  AlertTriangle,
  BarChart3,
  Settings,
  ChevronDown,
  ChevronRight,
  Menu,
  LogOut,
  UserCircle,
  Calendar,
  FileText,
  History,
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';

const roleLabels: Record<string, string> = {
  employee: '员工',
  manager: '部门经理',
  hr: '人事',
  admin: '系统管理员',
};

interface MenuItem {
  key: string;
  label: string;
  icon: any;
  path?: string;
  children?: MenuItem[];
  admin?: boolean;
}

const allMenus: MenuItem[] = [
  { key: 'dashboard', label: '工作台', icon: LayoutDashboard, path: '/' },
  {
    key: 'leave',
    label: '请假管理',
    icon: CalendarClock,
    children: [
      { key: 'leave-apply', label: '请假申请', icon: FileText, path: '/leave/apply' },
      { key: 'leave-my', label: '我的请假', icon: Calendar, path: '/leave/my' },
    ],
  },
  {
    key: 'approval',
    label: '审批中心',
    icon: ClipboardCheck,
    children: [
      { key: 'approval-pending', label: '待审批', icon: ClipboardCheck, path: '/approval/pending' },
      { key: 'approval-history', label: '已审批', icon: History, path: '/approval/history' },
    ],
  },
  { key: 'quota', label: '假期额度', icon: Gift, path: '/quota' },
  {
    key: 'attendance',
    label: '考勤管理',
    icon: MapPin,
    children: [
      { key: 'attendance-checkin', label: '考勤打卡', icon: MapPin, path: '/attendance/checkin' },
      { key: 'attendance-calendar', label: '考勤日历', icon: Calendar, path: '/attendance/calendar' },
      { key: 'attendance-exception', label: '考勤异常', icon: AlertTriangle, path: '/attendance/exception' },
    ],
  },
  { key: 'stats', label: '统计报表', icon: BarChart3, path: '/stats' },
  { key: 'settings', label: '系统设置', icon: Settings, path: '/settings', admin: true },
];

function hasActiveChild(menu: MenuItem, pathname: string): boolean {
  if (menu.path && pathname.startsWith(menu.path)) return true;
  if (menu.children) {
    return menu.children.some((c) => hasActiveChild(c, pathname));
  }
  return false;
}

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, setCurrentMenu } = useAppStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set(['leave', 'approval', 'attendance']));

  const toggleMenu = (key: string) => {
    setExpandedMenus((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const filterMenus = (items: MenuItem[]): MenuItem[] => {
    return items
      .filter((m) => !m.admin || currentUser?.role === 'admin')
      .map((m) => ({
        ...m,
        children: m.children ? filterMenus(m.children) : undefined,
      }));
  };

  const menus = filterMenus(allMenus);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderMenuItem = (menu: MenuItem, level = 0) => {
    const Icon = menu.icon;
    const isExpanded = expandedMenus.has(menu.key);
    const isActive = hasActiveChild(menu, location.pathname);

    if (menu.children && menu.children.length > 0) {
      return (
        <div key={menu.key}>
          <button
            onClick={() => toggleMenu(menu.key)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-white/10 text-white'
                : 'text-primary-100 hover:text-white hover:bg-white/10'
            }`}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {!sidebarCollapsed && (
              <>
                <span className="flex-1 text-left">{menu.label}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${isExpanded ? '' : '-rotate-90'}`}
                />
              </>
            )}
          </button>
          {!sidebarCollapsed && isExpanded && (
            <div className="ml-2 mt-1 space-y-0.5 border-l border-white/10 pl-2">
              {menu.children.map((child) => renderMenuItem(child, level + 1))}
            </div>
          )}
        </div>
      );
    }

    return (
      <NavLink
        key={menu.key}
        to={menu.path!}
        onClick={() => setCurrentMenu(menu.key)}
        className={({ isActive }) =>
          isActive
            ? 'sidebar-link-active'
            : 'sidebar-link text-primary-100 hover:text-white hover:bg-white/10'
        }
      >
        <Icon className="w-5 h-5 flex-shrink-0" />
        {!sidebarCollapsed && <span>{menu.label}</span>}
      </NavLink>
    );
  };

  return (
    <div className="flex h-screen bg-zinc-50">
      <aside
        className={`${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } bg-gradient-to-b from-primary-900 via-primary-800 to-primary-950 text-white flex flex-col transition-all duration-300`}
      >
        <div className="h-16 flex items-center px-5 border-b border-white/10">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center font-bold text-lg shadow-lg">
            H
          </div>
          {!sidebarCollapsed && (
            <div className="ml-3">
              <div className="font-semibold text-lg">HR 系统</div>
              <div className="text-xs text-primary-200">人事管理平台</div>
            </div>
          )}
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menus.map((menu) => renderMenuItem(menu))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-zinc-100 flex items-center px-6 gap-4">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-zinc-100 text-zinc-600"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1" />
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-3 px-3 py-1.5 rounded-lg hover:bg-zinc-50 transition"
            >
              {currentUser?.avatar ? (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-9 h-9 rounded-full object-cover"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-medium">
                  {currentUser?.name?.charAt(0) || 'U'}
                </div>
              )}
              <div className="text-left">
                <div className="text-sm font-medium text-zinc-800">{currentUser?.name}</div>
                <div className="text-xs text-zinc-500">
                  {currentUser?.department} · {roleLabels[currentUser?.role || 'employee']}
                </div>
              </div>
              <ChevronDown className={`w-4 h-4 text-zinc-400 transition ${userMenuOpen ? 'rotate-180' : ''}`} />
            </button>
            {userMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-card-hover border border-zinc-100 py-2 z-50">
                <div className="px-4 py-3 border-b border-zinc-50">
                  <div className="font-medium text-zinc-800">{currentUser?.name}</div>
                  <div className="text-sm text-zinc-500">{currentUser?.email}</div>
                </div>
                <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
                  <UserCircle className="w-4 h-4" />
                  个人信息
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  退出登录
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
