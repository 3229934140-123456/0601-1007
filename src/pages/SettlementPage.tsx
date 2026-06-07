import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Card, Button, Badge, ProgressBar } from '@/components/Layout/GameLayout';
import { formatCurrency, formatEmission, calculateScore } from '@/engine/gameEngine';
import { Trophy, TrendingUp, TrendingDown, Award, Save, RotateCcw, ArrowRight, Target, Users, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

export function SettlementPage() {
  const { gameState, endYear, saveGame, resetGame, setCurrentPage } = useGameStore();
  const [showAnimation, setShowAnimation] = useState(true);
  const [animatedScore, setAnimatedScore] = useState(0);

  if (!gameState) return null;

  const { company, governmentTarget, satisfaction, techCards, reductions, competitors, year } = gameState;

  const totalScore = calculateScore(
    company,
    company.totalEmission,
    governmentTarget,
    satisfaction,
    techCards,
    reductions
  );

  const targetCompleted = governmentTarget.currentReduction >= governmentTarget.targetReduction;
  const completedProjects = reductions.filter((p) => p.status === 'completed').length;
  const equippedTech = techCards.filter((t) => t.equipped).length;

  const scoreDetails = [
    { name: '财务表现', score: Math.min(100, (company.cash / 10000000) * 100), weight: 0.3, icon: '💰' },
    { name: '减排成效', score: Math.min(100, Math.max(0, 100 - (company.totalEmission / 100000) * 100)), weight: 0.3, icon: '🌿' },
    { name: '目标完成度', score: Math.min(100, (governmentTarget.currentReduction / governmentTarget.targetReduction) * 100), weight: 0.2, icon: '🎯' },
    { name: '员工满意', score: satisfaction, weight: 0.1, icon: '😊' },
    { name: '技术创新', score: Math.min(100, equippedTech * 20 + completedProjects * 5), weight: 0.1, icon: '🔬' },
  ];

  const sortedCompetitors = [...competitors].sort((a, b) => b.score - a.score);
  const playerRank = sortedCompetitors.findIndex((c) => c.id === 'player') + 1 || Math.floor(sortedCompetitors.length / 2) + 1;

  const allRanked = [
    { name: company.name, score: totalScore, isPlayer: true, emission: company.totalEmission },
    ...competitors.map((c) => ({ name: c.name, score: c.score, isPlayer: false, emission: c.emission })),
  ].sort((a, b) => b.score - a.score);

  const handleNextYear = () => {
    setCurrentPage('overview');
  };

  const handleSave = () => {
    saveGame();
  };

  const handleRestart = () => {
    resetGame();
  };

  const getScoreRank = (score: number) => {
    if (score >= 90) return { label: 'S', color: 'from-amber-400 to-orange-500', text: '传奇' };
    if (score >= 80) return { label: 'A', color: 'from-emerald-400 to-teal-500', text: '优秀' };
    if (score >= 70) return { label: 'B', color: 'from-sky-400 to-blue-500', text: '良好' };
    if (score >= 60) return { label: 'C', color: 'from-violet-400 to-purple-500', text: '合格' };
    return { label: 'D', color: 'from-rose-400 to-red-500', text: '待提升' };
  };

  const scoreRank = getScoreRank(totalScore);

  const decisionHighlights = [
    { type: 'best', title: '最佳决策', desc: '投资屋顶太阳能项目，年减排5000吨' },
    { type: 'worst', title: '待改进', desc: '煤电占比偏高，可增加绿电采购' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">年度结算</h1>
          <p className="text-slate-500">第 {year} 年度经营总结</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSave} icon={<Save className="w-4 h-4" />}>
            保存进度
          </Button>
          <Button variant="outline" onClick={handleRestart} icon={<RotateCcw className="w-4 h-4" />}>
            重新开始
          </Button>
          <Button onClick={handleNextYear} icon={<ArrowRight className="w-4 h-4" />}>
            继续经营
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card className="col-span-1">
          <div className="text-center py-6">
            <div className="relative inline-flex items-center justify-center w-40 h-40 mx-auto mb-4">
              <svg className="w-40 h-40 transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="12"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  fill="none"
                  stroke="url(#scoreGradient)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${(totalScore / 100) * 440} 440`}
                  className="transition-all duration-2000"
                />
                <defs>
                  <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#14b8a6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className={cn(
                  'w-16 h-16 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-2xl font-bold mb-1',
                  scoreRank.color
                )}>
                  {scoreRank.label}
                </div>
                <p className="text-xs text-slate-500">{scoreRank.text}</p>
              </div>
            </div>

            <h2 className="text-4xl font-bold text-slate-800 font-mono mb-1">
              {totalScore}
              <span className="text-lg text-slate-500 ml-1">分</span>
            </h2>
            <p className="text-sm text-slate-500 mb-4">综合经营评分</p>

            <div className="flex justify-center gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-emerald-600 font-mono">
                  {formatCurrency(company.cash)}
                </p>
                <p className="text-xs text-slate-500">企业资产</p>
              </div>
              <div className="w-px bg-slate-200" />
              <div className="text-center">
                <p className="text-2xl font-bold text-rose-600 font-mono">
                  {formatEmission(company.totalEmission)}
                </p>
                <p className="text-xs text-slate-500">年度排放</p>
              </div>
            </div>
          </div>
        </Card>

        <Card title="评分明细" icon="📊" className="col-span-2">
          <div className="space-y-4">
            {scoreDetails.map((detail, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{detail.icon}</span>
                    <span className="font-medium text-slate-700">{detail.name}</span>
                    <span className="text-xs text-slate-400">({(detail.weight * 100).toFixed(0)}%)</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-800 font-mono">{detail.score.toFixed(0)}</span>
                    <span className="text-sm text-slate-500 ml-1">分</span>
                  </div>
                </div>
                <ProgressBar value={detail.score} color="emerald" size="sm" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card title="政府目标完成情况" icon="🎯">
          <div className="space-y-4">
            <div className="text-center p-4 rounded-xl bg-slate-50">
              <div className={cn(
                'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-2',
                targetCompleted ? 'bg-emerald-100' : 'bg-amber-100'
              )}>
                {targetCompleted ? (
                  <Trophy className="w-8 h-8 text-emerald-600" />
                ) : (
                  <Target className="w-8 h-8 text-amber-600" />
                )}
              </div>
              <p className="font-bold text-slate-800">
                {targetCompleted ? '目标已达成！' : '目标未达成'}
              </p>
              <p className="text-sm text-slate-500">
                {targetCompleted ? '获得政府奖励金' : '需支付排放罚款'}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">目标减排量</span>
                <span className="font-medium">{formatEmission(governmentTarget.targetReduction)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">实际减排量</span>
                <span className="font-medium text-emerald-600">
                  {formatEmission(governmentTarget.currentReduction)}
                </span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-slate-100">
                <span className="text-slate-600">{targetCompleted ? '获得奖励' : '应付罚款'}</span>
                <span className={cn(
                  'font-bold',
                  targetCompleted ? 'text-emerald-600' : 'text-rose-600'
                )}>
                  {targetCompleted ? '+' : '-'}{formatCurrency(targetCompleted ? governmentTarget.reward : governmentTarget.penalty)}
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card title="竞争排名" icon="🏆">
          <div className="space-y-2">
            {allRanked.slice(0, 4).map((item, index) => (
              <div
                key={index}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-xl transition-all',
                  item.isPlayer
                    ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200'
                    : 'bg-slate-50 hover:bg-slate-100'
                )}
              >
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm',
                  index === 0 ? 'bg-amber-400 text-white' :
                  index === 1 ? 'bg-slate-400 text-white' :
                  index === 2 ? 'bg-amber-700 text-white' :
                  'bg-slate-200 text-slate-600'
                )}>
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn(
                    'font-medium truncate',
                    item.isPlayer ? 'text-emerald-700' : 'text-slate-700'
                  )}>
                    {item.name}
                    {item.isPlayer && <span className="ml-1 text-xs">(你)</span>}
                  </p>
                  <p className="text-xs text-slate-500">
                    排放 {formatEmission(item.emission)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-800 font-mono">{item.score}分</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 text-center">
            <p className="text-sm text-slate-600">
              你的排名: <span className="font-bold text-emerald-600">第 {allRanked.findIndex(r => r.isPlayer) + 1} 名</span>
            </p>
          </div>
        </Card>

        <Card title="年度成就" icon="🏅">
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Award className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="font-medium text-emerald-800">减排先锋</p>
                <p className="text-xs text-emerald-600">完成 {completedProjects} 个减排项目</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-violet-50 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-violet-600" />
              </div>
              <div>
                <p className="font-medium text-violet-800">科技创新者</p>
                <p className="text-xs text-violet-600">装备 {equippedTech} 张技术卡</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-sky-50 rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-sky-600" />
              </div>
              <div>
                <p className="font-medium text-sky-800">最佳雇主</p>
                <p className="text-xs text-sky-600">员工满意度 {satisfaction}%</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="决策复盘" icon="📝" subtitle="关键决策影响分析">
        <div className="grid grid-cols-2 gap-6">
          {decisionHighlights.map((highlight, index) => (
            <div
              key={index}
              className={cn(
                'p-4 rounded-xl border-2',
                highlight.type === 'best'
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-amber-50 border-amber-200'
              )}
            >
              <div className="flex items-center gap-2 mb-2">
                {highlight.type === 'best' ? (
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-amber-600" />
                )}
                <span className={cn(
                  'font-semibold',
                  highlight.type === 'best' ? 'text-emerald-700' : 'text-amber-700'
                )}>
                  {highlight.title}
                </span>
              </div>
              <p className={cn(
                'text-sm',
                highlight.type === 'best' ? 'text-emerald-600' : 'text-amber-600'
              )}>
                {highlight.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-sky-50 to-violet-50 rounded-xl border border-sky-100">
          <h4 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
            <span className="text-xl">💡</span>
            经营建议
          </h4>
          <ul className="space-y-1 text-sm text-slate-600">
            <li>• 继续增加绿电采购比例，优化能源结构</li>
            <li>• 投资更多减排项目，争取在下一年度达成减排目标</li>
            <li>• 解锁并装备技术卡，获得额外减排和收益加成</li>
            <li>• 关注政策事件，及时把握补贴和优惠机会</li>
          </ul>
        </div>
      </Card>
    </div>
  );
}
