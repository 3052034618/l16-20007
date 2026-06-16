## 1. 架构设计

```mermaid
graph TB
    subgraph "Frontend (React 18)"
        A["Pages 页面层"] --> B["Components 组件层"]
        B --> C["Hooks 自定义钩子"]
        C --> D["Zustand Store 状态管理"]
        D --> E["API Client 接口层"]
    end
    
    subgraph "Backend (Express 4)"
        F["Routes 路由层"] --> G["Middleware 中间件"]
        G --> H["Controllers 控制器"]
        H --> I["Services 业务服务层"]
        I --> J["Repositories 数据访问层"]
    end
    
    subgraph "Data Layer"
        K["SQLite 数据库"]
        L["内存数据 (开发期 Mock)"]
    end
    
    E --> F
    J --> K
    J --> L
    
    subgraph "Shared"
        M["TypeScript 类型定义"]
        N["工具函数 (日期/节假日计算)"]
    end
    
    A --> M
    I --> M
    I --> N
```

## 2. 技术描述

- **前端**：React 18 + TypeScript 5 + Vite 5 + Tailwind CSS 3 + Zustand 4 + React Router 6 + lucide-react
- **初始化工具**：vite-init (react-express-ts 模板)
- **后端**：Express 4 + TypeScript 5 + CORS + better-sqlite3
- **数据库**：SQLite (本地文件存储，无需额外服务)，开发期提供完整 Mock 数据
- **图表库**：recharts (React 图表组件)
- **日期处理**：date-fns (轻量级日期工具库)

## 3. 路由定义

### 前端路由
| 路由 | 用途 |
|------|------|
| / | 工作台(首页) |
| /leave/apply | 新建请假申请 |
| /leave/my | 我的请假记录 |
| /leave/detail/:id | 请假详情与审批进度 |
| /approval/pending | 待我审批 |
| /approval/history | 我已审批 |
| /quota | 假期额度 |
| /attendance/checkin | 考勤打卡 |
| /attendance/calendar | 考勤日历 |
| /attendance/exception | 考勤异常 |
| /stats | 统计报表 |
| /admin/users | 用户管理 |
| /admin/settings | 系统设置 |
| /login | 登录页 |

### 后端 API 路由
| Method | Route | 用途 |
|--------|-------|------|
| POST | /api/auth/login | 用户登录 |
| GET | /api/users/me | 获取当前用户信息 |
| GET | /api/users | 获取用户列表 |
| GET | /api/leave/quotas | 获取假期额度列表 |
| GET | /api/leave/quota-logs | 获取额度变更流水 |
| POST | /api/leave/applications | 提交请假申请 |
| GET | /api/leave/applications | 获取请假申请列表 |
| GET | /api/leave/applications/:id | 获取请假申请详情 |
| POST | /api/leave/applications/:id/approve | 审批通过 |
| POST | /api/leave/applications/:id/reject | 审批拒绝 |
| POST | /api/attendance/checkin | 考勤打卡 |
| GET | /api/attendance/records | 获取打卡记录 |
| GET | /api/attendance/calendar | 获取考勤月历数据 |
| GET | /api/attendance/exceptions | 获取考勤异常列表 |
| POST | /api/attendance/makeup | 提交补卡申请 |
| POST | /api/attendance/makeup/:id/approve | 审批补卡 |
| GET | /api/stats/leave | 请假统计 |
| GET | /api/stats/attendance | 考勤统计 |
| GET | /api/settings/holidays | 获取节假日配置 |
| GET | /api/settings/leave-types | 获取假期类型配置 |

## 4. API 类型定义

```typescript
// 共享类型定义
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'manager' | 'hr' | 'admin';
  department: string;
  managerId: string | null;
  avatar: string;
}

export interface LeaveType {
  id: string;
  name: string;
  code: 'annual' | 'sick' | 'personal' | 'compensatory' | 'marriage' | 'maternity' | 'funeral';
  unit: 'day' | 'hour';
  annualQuota: number;
  carryOver: boolean;
  color: string;
}

export interface LeaveQuota {
  id: string;
  userId: string;
  leaveTypeId: string;
  year: number;
  total: number;
  used: number;
  frozen: number;
  remaining: number;
}

export type LeaveApplicationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface LeaveApplication {
  id: string;
  userId: string;
  applicantName: string;
  leaveTypeId: string;
  leaveTypeName: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  actualDays: number;
  reason: string;
  status: LeaveApplicationStatus;
  createdAt: string;
  approvals: ApprovalRecord[];
}

export interface ApprovalRecord {
  id: string;
  applicationId: string;
  approverId: string;
  approverName: string;
  level: number;
  status: 'pending' | 'approved' | 'rejected';
  comment: string;
  approvedAt: string | null;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  workHours: number;
  status: 'normal' | 'late' | 'early' | 'absent' | 'leave' | 'weekend' | 'holiday';
  exceptionId: string | null;
}

export type AttendanceExceptionType = 'late' | 'early_leave' | 'absent' | 'miss_checkin' | 'miss_checkout';

export interface AttendanceException {
  id: string;
  userId: string;
  date: string;
  type: AttendanceExceptionType;
  minutes: number;
  relatedLeaveId: string | null;
  makeupRequestId: string | null;
  resolved: boolean;
  remark: string;
}

export interface MakeupRequest {
  id: string;
  userId: string;
  exceptionId: string;
  date: string;
  missedType: 'checkin' | 'checkout';
  actualTime: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approverId: string | null;
  approvedAt: string | null;
}
```

## 5. 服务端架构图

```mermaid
graph LR
    A["API Routes"] --> B["Auth Middleware"]
    B --> C["Controller"]
    C --> D["Service Layer"]
    D --> E["LeaveService"]
    D --> F["ApprovalService"]
    D --> G["QuotaService"]
    D --> H["AttendanceService"]
    D --> I["StatsService"]
    E --> J["Repository Layer"]
    F --> J
    G --> J
    H --> J
    I --> J
    J --> K["SQLite Database"]
    
    subgraph "核心业务逻辑"
        L["额度冻结/扣减/解冻"]
        M["跨天请假天数计算(扣除周末节假日)"]
        N["多级审批流转"]
        O["年度额度重置"]
        P["考勤异常检测与关联"]
    end
    
    G --> L
    E --> M
    F --> N
    G --> O
    H --> P
```

## 6. 数据模型

### 6.1 ER 图

```mermaid
erDiagram
    USER ||--o{ LEAVE_APPLICATION : "提交"
    USER ||--o{ LEAVE_QUOTA : "拥有"
    USER ||--o{ ATTENDANCE_RECORD : "打卡"
    USER ||--o{ ATTENDANCE_EXCEPTION : "产生"
    USER ||--o{ MAKEUP_REQUEST : "申请"
    USER ||--o{ APPROVAL_RECORD : "审批"
    LEAVE_TYPE ||--o{ LEAVE_QUOTA : "定义"
    LEAVE_TYPE ||--o{ LEAVE_APPLICATION : "被使用"
    LEAVE_APPLICATION ||--o{ APPROVAL_RECORD : "包含"
    LEAVE_APPLICATION ||--o{ QUOTA_LOG : "产生"
    LEAVE_APPLICATION }o--o| ATTENDANCE_EXCEPTION : "关联"
    ATTENDANCE_EXCEPTION ||--o| MAKEUP_REQUEST : "对应"
    
    USER {
        string id PK
        string name
        string email
        string role
        string department
        string managerId FK
    }
    
    LEAVE_TYPE {
        string id PK
        string name
        string code
        string unit
        number annualQuota
    }
    
    LEAVE_QUOTA {
        string id PK
        string userId FK
        string leaveTypeId FK
        number year
        number total
        number used
        number frozen
    }
    
    LEAVE_APPLICATION {
        string id PK
        string userId FK
        string leaveTypeId FK
        string startDate
        string endDate
        number actualDays
        string status
    }
    
    APPROVAL_RECORD {
        string id PK
        string applicationId FK
        string approverId FK
        number level
        string status
        string comment
    }
    
    QUOTA_LOG {
        string id PK
        string quotaId FK
        string applicationId FK
        string type
        number amount
        string createdAt
    }
    
    ATTENDANCE_RECORD {
        string id PK
        string userId FK
        string date
        string checkIn
        string checkOut
        string status
    }
    
    ATTENDANCE_EXCEPTION {
        string id PK
        string userId FK
        string date
        string type
        number minutes
        string leaveApplicationId FK
        string makeupRequestId FK
    }
    
    MAKEUP_REQUEST {
        string id PK
        string userId FK
        string exceptionId FK
        string status
    }
```

### 6.2 核心业务逻辑说明

**1. 额度冻结机制**
- 提交请假时调用 `QuotaService.freezeQuota(userId, leaveTypeId, days)`
- 检查 `remaining = total - used - frozen` 是否充足
- 充足则 `frozen += days` 并写入 QUOTA_LOG (type='freeze')
- 审批中其他申请只能使用剩余可用额度，避免超额

**2. 额度扣减/解冻**
- 审批通过：`frozen -= days`, `used += days`，QUOTA_LOG (type='deduct')
- 审批拒绝：`frozen -= days`，QUOTA_LOG (type='unfreeze')
- 事务保证操作原子性

**3. 跨天请假天数计算**
- 输入：startDate, endDate, startTime, endTime
- 遍历日期区间，过滤掉周末与法定节假日
- 首尾天根据 startTime/endTime 按比例计算 (半天=0.5)
- 输出：actualDays (精度 0.5)

**4. 年度额度重置**
- 每年 1 月 1 日触发，遍历所有用户和假期类型
- 可结转类型：`used` 清零，`total` 保持，`remaining = total - frozen`
- 不可结转类型：`total` 重新赋值年度额度，`used` 和 `frozen` 清零

**5. 考勤异常检测**
- 每日结算：对比打卡时间与标准工作时间 (9:00-18:00)
- 迟到：checkIn > 9:00 且无关联请假
- 早退：checkOut < 18:00 且无关联请假
- 缺勤：无打卡记录且无请假/节假日
- 漏打卡：只有 checkIn 或只有 checkOut
