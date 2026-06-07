import { useGameStore } from '@/store/gameStore';
import {
  Building2,
  Zap,
  Factory,
  Leaf,
  FileText,
  BarChart3,
  Trophy,
  Calendar,
  DollarSign,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { id: 'overview', label: '公司概况', icon: Building2 },
  { id: 'energy', label: '能源采购', icon: Zap },
  { id: 'production', label: '生产排程', icon: Factory },
  { id: 'reduction', label: '减排项目', icon: Leaf },
  { id: 'policy', label: '政策事件', icon: FileText },
  { id: 'report', label: '排放报表', icon: BarChart3 },
  { id: 'settlement', label: '结算评分', icon: Trophy },
];

export function Sidebar() {
  const { currentPage, setCurrentPage, gameState } = useGameStore();

  return (
    <aside className="w-64 bg-slate-900 text-white h-screen flex flex-col border-r border-slate-700">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-xl">
            🌱
          </div>
          <div>
            <h1 className="font-bold text-lg">碳中和模拟器</h1>
            <p className="text-xs text-slate-400">企业经营决策游戏</p>
          </div>
        </div>
      </div>

      {gameState && (
        <div className="px-4 py-3 border-b border-slate-700">
          <div className="bg-slate-800 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400">当前年度</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                第 {gameState.year} 年
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">可用资金</span>
              <span className="text-amber-400 font-mono font-bold flex items-center gap-1">
                <DollarSign className="w-3 h-3" />
                {(gameState.company.cash / 10000).toFixed(0)}万
              </span>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setCurrentPage(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-900/50'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-700">
        {gameState && gameState.currentEvent && (
          <div className="mb-3 bg-amber-900/30 border border-amber-600/50 rounded-lg p-3 animate-pulse">
            <p className="text-amber-400 text-sm font-medium">⚠️ 有待处理事件</p>
            <button
              onClick={() => setCurrentPage('policy')}
              className="text-xs text-amber-300 underline mt-1"
            >
              立即查看
            </button>
          </div>
        )}
        <p className="text-xs text-slate-500 text-center">
          碳中和经营模拟 v1.0
        </p>
      </div>
    </aside>
  );
}
