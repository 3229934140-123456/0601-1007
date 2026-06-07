import { useGameStore } from '@/store/gameStore';
import { StatCard, Card, Button } from '@/components/Layout/GameLayout';
import { PieChart, BarChart } from '@/components/Charts/Charts';
import { formatCurrency, formatEmission } from '@/engine/gameEngine';
import { DollarSign, Cloud, TrendingDown, Target, Users, Award, Calendar, ArrowRight } from 'lucide-react';

export function OverviewPage() {
  const { gameState, setCurrentPage, endYear } = useGameStore();

  if (!gameState) return null;

  const { company, energy, production, governmentTarget, satisfaction, reductions, techCards, year } = gameState;

  const energyData = [
    { label: '煤电', value: energy.coalPower, color: '#64748b' },
    { label: '气电', value: energy.gasPower, color: '#f59e0b' },
    { label: '绿电', value: energy.greenPower, color: '#10b981' },
  ];

  const emissionBySource = [
    { label: '能源消耗', value: Math.round(company.totalEmission * 0.6) },
    { label: '生产过程', value: Math.round(company.totalEmission * 0.3) },
    { label: '其他排放', value: Math.round(company.totalEmission * 0.1) },
  ];

  const completedProjects = reductions.filter((p) => p.status === 'completed').length;
  const equippedTech = techCards.filter((t) => t.equipped).length;
  const targetProgress = (governmentTarget.currentReduction / governmentTarget.targetReduction) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">公司概况</h1>
          <p className="text-slate-500">第 {year} 年度经营总览</p>
        </div>
        <Button
          onClick={endYear}
          icon={<ArrowRight className="w-4 h-4" />}
        >
          结束年度
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="可用资金"
          value={formatCurrency(company.cash)}
          subtitle="年度预算剩余"
          icon={<DollarSign className="w-5 h-5" />}
          color="amber"
          trend="neutral"
          trendValue={formatCurrency(company.annualBudget - company.budgetUsed)}
        />
        <StatCard
          title="年度排放"
          value={formatEmission(company.totalEmission)}
          subtitle="二氧化碳当量"
          icon={<Cloud className="w-5 h-5" />}
          color="rose"
          trend="down"
          trendValue="较基准"
        />
        <StatCard
          title="排放强度"
          value={`${company.emissionIntensity.toFixed(2)} t/单位`}
          subtitle="单位产品排放"
          icon={<TrendingDown className="w-5 h-5" />}
          color="sky"
          trend="down"
          trendValue="同比改善"
        />
        <StatCard
          title="员工满意度"
          value={`${satisfaction}%`}
          subtitle="团队士气指数"
          icon={<Users className="w-5 h-5" />}
          color="violet"
          trend={satisfaction >= 70 ? 'up' : satisfaction >= 50 ? 'neutral' : 'down'}
          trendValue={satisfaction >= 70 ? '良好' : satisfaction >= 50 ? '一般' : '偏低'}
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card title="政府减排目标" icon="🎯" className="col-span-1">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">年度目标</span>
                <span className="font-medium text-slate-800">
                  减排 {formatEmission(governmentTarget.targetReduction)}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    targetProgress >= 100
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                      : targetProgress >= 60
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                      : 'bg-gradient-to-r from-rose-400 to-red-500'
                  }`}
                  style={{ width: `${Math.min(100, targetProgress)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs mt-1">
                <span className="text-slate-500">
                  已完成 {formatEmission(governmentTarget.currentReduction)}
                </span>
                <span className={targetProgress >= 100 ? 'text-emerald-600' : 'text-slate-500'}>
                  {targetProgress.toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
              <div className="text-center">
                <p className="text-xs text-slate-500 mb-1">达标奖励</p>
                <p className="text-emerald-600 font-bold">+{formatCurrency(governmentTarget.reward)}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-slate-500 mb-1">未达标罚款</p>
                <p className="text-rose-600 font-bold">-{formatCurrency(governmentTarget.penalty)}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card title="能源结构" icon="⚡" className="col-span-1">
          <div className="flex justify-center">
            <PieChart data={energyData} size={180} thickness={32} />
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">总能源需求</span>
              <span className="font-medium text-slate-800">
                {energy.totalDemand.toLocaleString()} MWh
              </span>
            </div>
          </div>
        </Card>

        <Card title="产能利用" icon="🏭" className="col-span-1">
          <div className="space-y-4">
            <div className="text-center">
              <div className="relative inline-flex items-center justify-center w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="12"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    fill="none"
                    stroke="url(#capacityGradient)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${(production.utilizationRate / 100) * 352} 352`}
                    className="transition-all duration-1000"
                  />
                  <defs>
                    <linearGradient id="capacityGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#14b8a6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-slate-800">
                    {production.utilizationRate.toFixed(0)}%
                  </span>
                  <span className="text-xs text-slate-500">利用率</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="text-center">
                <p className="text-xs text-slate-500 mb-1">当前产量</p>
                <p className="font-bold text-slate-800">
                  {production.currentOutput.toLocaleString()}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-slate-500 mb-1">最大产能</p>
                <p className="font-bold text-slate-500">
                  {production.maxCapacity.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card title="排放来源分布" icon="☁️" className="col-span-2">
          <div className="h-48">
            <BarChart data={emissionBySource} height={160} />
          </div>
        </Card>

        <Card title="成就进度" icon="🏆">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Award className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-700">已完成减排项目</p>
                <p className="text-xs text-slate-500">{completedProjects} / {reductions.length}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
                <span className="text-lg">🔬</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-700">已装备技术卡</p>
                <p className="text-xs text-slate-500">{equippedTech} / 3 槽位</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-700">经营年度</p>
                <p className="text-xs text-slate-500">第 {year} 年，持续经营中</p>
              </div>
            </div>

            <button
              onClick={() => setCurrentPage('reduction')}
              className="w-full mt-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium flex items-center justify-center gap-1"
            >
              查看更多成就 <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <button
          onClick={() => setCurrentPage('energy')}
          className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all text-left group"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">⚡</span>
            <h3 className="font-semibold text-slate-800 group-hover:text-emerald-600 transition-colors">
              能源采购
            </h3>
          </div>
          <p className="text-xs text-slate-500">调整能源结构，采购绿电与碳配额</p>
        </button>

        <button
          onClick={() => setCurrentPage('production')}
          className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all text-left group"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">🏭</span>
            <h3 className="font-semibold text-slate-800 group-hover:text-emerald-600 transition-colors">
              生产排程
            </h3>
          </div>
          <p className="text-xs text-slate-500">调节产能，平衡营收与排放</p>
        </button>

        <button
          onClick={() => setCurrentPage('reduction')}
          className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all text-left group"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">🌿</span>
            <h3 className="font-semibold text-slate-800 group-hover:text-emerald-600 transition-colors">
              减排项目
            </h3>
          </div>
          <p className="text-xs text-slate-500">投资节能项目，解锁绿色技术</p>
        </button>

        <button
          onClick={() => setCurrentPage('report')}
          className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all text-left group"
        >
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">📊</span>
            <h3 className="font-semibold text-slate-800 group-hover:text-emerald-600 transition-colors">
              排放报表
            </h3>
          </div>
          <p className="text-xs text-slate-500">查看详细排放数据与财务报表</p>
        </button>
      </div>
    </div>
  );
}
