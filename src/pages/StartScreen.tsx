import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { industryConfigs } from '@/data/gameData';
import type { IndustryType, DifficultyType } from '@/types/game';
import { Button } from '@/components/Layout/GameLayout';
import { Leaf, Zap, Building2, Play, Trophy, Target, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';

const industryIcons: Record<string, React.ReactNode> = {
  manufacturing: <Building2 className="w-8 h-8" />,
  energy: <Zap className="w-8 h-8" />,
  service: <Leaf className="w-8 h-8" />,
};

const difficulties: { id: DifficultyType; name: string; description: string; color: string }[] = [
  {
    id: 'easy',
    name: '简单模式',
    description: '事件频率低，减排目标宽松，适合新手入门',
    color: 'emerald',
  },
  {
    id: 'normal',
    name: '普通模式',
    description: '标准难度，平衡的挑战与收益',
    color: 'amber',
  },
  {
    id: 'hard',
    name: '困难模式',
    description: '事件频发，目标严格，考验决策能力',
    color: 'rose',
  },
];

export function StartScreen() {
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryType | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyType>('normal');
  const startGame = useGameStore((state) => state.startGame);
  const loadGame = useGameStore((state) => state.loadGame);

  const hasSavedGame = typeof window !== 'undefined' && localStorage.getItem('carbon-game-storage') !== null;

  const handleStart = () => {
    if (selectedIndustry) {
      startGame(selectedIndustry, selectedDifficulty);
    }
  };

  const handleContinue = () => {
    loadGame();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-5xl w-full">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 mb-6 shadow-2xl shadow-emerald-500/30">
            <span className="text-4xl">🌱</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
            碳中和经营模拟器
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            在轻量对局中理解减排决策，平衡商业利益与环境责任，
            打造你的绿色企业帝国
          </p>
        </div>

        {hasSavedGame && (
          <div className="mb-8 flex justify-center">
            <button
              onClick={handleContinue}
              className="px-6 py-3 bg-slate-800/50 backdrop-blur border border-slate-600 text-white rounded-xl hover:bg-slate-700/50 transition-all flex items-center gap-2"
            >
              <Trophy className="w-5 h-5 text-amber-400" />
              继续上一局游戏
            </button>
          </div>
        )}

        <div className="mb-10">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            选择你的行业
          </h2>
          <div className="grid grid-cols-3 gap-6">
            {industryConfigs.map((industry) => (
              <button
                key={industry.id}
                onClick={() => setSelectedIndustry(industry.id as IndustryType)}
                className={cn(
                  'relative p-6 rounded-2xl text-left transition-all duration-300 transform hover:-translate-y-1',
                  'border-2 backdrop-blur-sm',
                  selectedIndustry === industry.id
                    ? 'bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border-emerald-400 shadow-xl shadow-emerald-500/20'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                )}
              >
                <div className={cn(
                  'w-14 h-14 rounded-xl flex items-center justify-center mb-4',
                  selectedIndustry === industry.id
                    ? 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white'
                    : 'bg-white/10 text-slate-300'
                )}>
                  <span className="text-2xl">{industry.icon}</span>
                </div>
                <h3 className={cn(
                  'text-xl font-bold mb-2',
                  selectedIndustry === industry.id ? 'text-emerald-400' : 'text-white'
                )}>
                  {industry.name}
                </h3>
                <p className="text-sm text-slate-400 mb-4 h-12">
                  {industry.description}
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">初始资金</span>
                    <span className="text-amber-400 font-mono">
                      {(industry.initialCash / 10000).toFixed(0)}万
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">初始排放</span>
                    <span className="text-rose-400 font-mono">
                      {(industry.initialEmission / 1000).toFixed(0)}千吨
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">难度</span>
                    <span className="text-slate-300">{industry.difficulty}</span>
                  </div>
                </div>
                {selectedIndustry === industry.id && (
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-lg">
                    ✓
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-10">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-amber-400" />
            选择难度
          </h2>
          <div className="grid grid-cols-3 gap-4">
            {difficulties.map((diff) => (
              <button
                key={diff.id}
                onClick={() => setSelectedDifficulty(diff.id)}
                className={cn(
                  'p-4 rounded-xl text-left transition-all border-2',
                  selectedDifficulty === diff.id
                    ? diff.color === 'emerald' ? 'bg-emerald-500/20 border-emerald-400'
                    : diff.color === 'amber' ? 'bg-amber-500/20 border-amber-400'
                    : 'bg-rose-500/20 border-rose-400'
                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                )}
              >
                <h4 className={cn(
                  'font-bold mb-1',
                  selectedDifficulty === diff.id
                    ? diff.color === 'emerald' ? 'text-emerald-400'
                    : diff.color === 'amber' ? 'text-amber-400'
                    : 'text-rose-400'
                    : 'text-white'
                )}>
                  {diff.name}
                </h4>
                <p className="text-xs text-slate-400">{diff.description}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={handleStart}
            disabled={!selectedIndustry}
            icon={<Play className="w-5 h-5" />}
            className="px-12 py-4 text-lg"
          >
            开始游戏
          </Button>
        </div>

        <div className="mt-12 grid grid-cols-4 gap-4 text-center">
          <div className="bg-white/5 backdrop-blur rounded-xl p-4">
            <div className="text-2xl mb-2">🏭</div>
            <h5 className="text-white font-semibold text-sm">7个游戏界面</h5>
            <p className="text-xs text-slate-500 mt-1">全方位经营模拟</p>
          </div>
          <div className="bg-white/5 backdrop-blur rounded-xl p-4">
            <div className="text-2xl mb-2">⚡</div>
            <h5 className="text-white font-semibold text-sm">能源决策</h5>
            <p className="text-xs text-slate-500 mt-1">绿电采购与转型</p>
          </div>
          <div className="bg-white/5 backdrop-blur rounded-xl p-4">
            <div className="text-2xl mb-2">🌿</div>
            <h5 className="text-white font-semibold text-sm">减排项目</h5>
            <p className="text-xs text-slate-500 mt-1">投资绿色未来</p>
          </div>
          <div className="bg-white/5 backdrop-blur rounded-xl p-4">
            <div className="text-2xl mb-2">📊</div>
            <h5 className="text-white font-semibold text-sm">数据复盘</h5>
            <p className="text-xs text-slate-500 mt-1">决策影响可视化</p>
          </div>
        </div>
      </div>
    </div>
  );
}
