## 1. 架构设计

```mermaid
graph TD
    subgraph "前端应用层"
        A["React 应用入口"] --> B["路由层 (React Router)"]
        B --> C["页面组件层"]
        C --> D["公司概况页"]
        C --> E["能源采购页"]
        C --> F["生产排程页"]
        C --> G["减排项目页"]
        C --> H["政策事件页"]
        C --> I["排放报表页"]
        C --> J["结算评分页"]
        C --> K["角色选择页"]
    end
    
    subgraph "状态管理层"
        L["游戏状态 Context"]
        M["自定义 Hooks"]
    end
    
    subgraph "业务逻辑层"
        N["游戏引擎 (计算逻辑)"]
        O["数据模型与常量"]
        P["事件系统"]
    end
    
    subgraph "数据持久层"
        Q["localStorage 存档"]
        R["Mock 初始数据"]
    end
    
    subgraph "UI 组件层"
        S["通用组件 (卡片/按钮/图表)"]
        T["样式系统 (Tailwind CSS)"]
    end
    
    C --> L
    D --> M
    E --> M
    F --> M
    G --> M
    H --> M
    I --> M
    J --> M
    K --> M
    M --> N
    M --> O
    M --> P
    L --> Q
    L --> R
    C --> S
    S --> T
```

## 2. 技术描述

- **前端框架**：React 18 + TypeScript + Vite
- **样式方案**：Tailwind CSS 3 + CSS Variables 主题系统
- **状态管理**：React Context + useReducer + 自定义 Hooks
- **路由**：React Router v6
- **图表可视化**：原生 SVG + CSS 动画实现（轻量自定义饼图、柱状图、仪表盘）
- **数据持久化**：localStorage 存储游戏进度
- **图标**：Lucide React 图标库
- **动画**：CSS 动画 + Framer Motion（页面切换与微交互）

## 3. 路由定义

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页/角色选择 | 游戏入口，选择行业与难度 |
| `/game/overview` | 公司概况 | 企业信息与关键指标仪表盘 |
| `/game/energy` | 能源采购 | 能源结构调整与碳配额交易 |
| `/game/production` | 生产排程 | 产量调整与产能管理 |
| `/game/reduction` | 减排项目 | 节能项目投资与技术卡 |
| `/game/policy` | 政策事件 | 政策公告与突发事件 |
| `/game/report` | 排放报表 | 排放数据与财务报表 |
| `/game/settlement` | 结算评分 | 年度结算与复盘 |

## 4. 数据模型

### 4.1 游戏状态模型

```typescript
interface GameState {
  year: number;
  phase: 'planning' | 'event' | 'settlement';
  company: CompanyState;
  energy: EnergyState;
  production: ProductionState;
  reductions: ReductionProject[];
  techCards: TechCard[];
  policyEvents: PolicyEvent[];
  governmentTarget: GovernmentTarget;
  decisions: DecisionLog[];
  competitors: Competitor[];
  unlockedTech: string[];
  satisfaction: number;
  difficulty: 'easy' | 'normal' | 'hard';
  industry: 'manufacturing' | 'energy' | 'service';
}
```

### 4.2 核心实体定义

```typescript
interface CompanyState {
  name: string;
  cash: number;
  annualBudget: number;
  budgetUsed: number;
  totalEmission: number;
  emissionIntensity: number;
  carbonQuota: number;
  revenue: number;
}

interface EnergyState {
  coalPower: number;
  gasPower: number;
  greenPower: number;
  totalDemand: number;
  carbonPrice: number;
}

interface ProductionState {
  maxCapacity: number;
  currentOutput: number;
  utilizationRate: number;
  unitEmission: number;
  unitRevenue: number;
}

interface ReductionProject {
  id: string;
  name: string;
  description: string;
  cost: number;
  emissionReduction: number;
  duration: number;
  progress: number;
  status: 'available' | 'building' | 'completed';
  category: 'equipment' | 'process' | 'management';
}

interface TechCard {
  id: string;
  name: string;
  description: string;
  effect: string;
  unlockCondition: string;
  unlocked: boolean;
  equipped: boolean;
  rarity: 'common' | 'rare' | 'legendary';
}

interface PolicyEvent {
  id: string;
  type: 'announcement' | 'inspection' | 'subsidy' | 'penalty';
  title: string;
  description: string;
  choices?: EventChoice[];
  resolved: boolean;
  year: number;
}

interface EventChoice {
  id: string;
  text: string;
  effect: {
    cash?: number;
    emission?: number;
    satisfaction?: number;
    reputation?: number;
  };
}

interface GovernmentTarget {
  year: number;
  targetReduction: number;
  currentReduction: number;
  reward: number;
  penalty: number;
}

interface DecisionLog {
  id: string;
  year: number;
  category: string;
  description: string;
  impact: {
    cash: number;
    emission: number;
  };
}
```

### 4.3 初始数据

使用 Mock 数据初始化游戏，包括：
- 三个行业的不同初始参数
- 15+ 个减排项目配置
- 10+ 张技术卡
- 20+ 个政策/随机事件
- 3 个 AI 竞争对手数据

## 5. 核心游戏引擎

### 5.1 计算系统
- `calculateEmission()`: 综合计算年度碳排放
- `calculateFinance()`: 计算收入、成本、利润
- `calculateEmissionIntensity()`: 计算排放强度
- `processProjectProgress()`: 推进减排项目建设进度
- `triggerRandomEvent()`: 随机事件触发逻辑

### 5.2 事件系统
- 基于权重的随机事件触发
- 事件选择影响计算
- 政策效果持续生效机制

### 5.3 评分系统
- 财务表现评分 (30%)
- 减排成效评分 (30%)
- 目标完成度评分 (20%)
- 员工满意度评分 (10%)
- 技术创新评分 (10%)

## 6. 目录结构

```
src/
├── components/          # 通用组件
│   ├── Layout/         # 布局组件
│   ├── Cards/          # 卡片组件
│   ├── Charts/         # 图表组件
│   └── UI/             # 基础UI组件
├── pages/              # 页面组件
│   ├── StartScreen/    # 角色选择页
│   ├── Overview/       # 公司概况页
│   ├── Energy/         # 能源采购页
│   ├── Production/     # 生产排程页
│   ├── Reduction/      # 减排项目页
│   ├── Policy/         # 政策事件页
│   ├── Report/         # 排放报表页
│   └── Settlement/     # 结算评分页
├── hooks/              # 自定义 Hooks
├── context/            # React Context
├── engine/             # 游戏引擎逻辑
├── data/               # Mock 数据与常量
├── types/              # TypeScript 类型定义
├── utils/              # 工具函数
├── App.tsx
├── main.tsx
└── index.css
```
