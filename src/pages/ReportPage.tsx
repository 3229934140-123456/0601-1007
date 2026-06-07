import { useGameStore } from '@/store/gameStore';
import { Card, Badge } from '@/components/Layout/GameLayout';
import { BarChart, ComparisonBar } from '@/components/Charts/Charts';
import { formatCurrency, formatEmission } from '@/engine/gameEngine';
import { BarChart3, TrendingDown, TrendingUp, DollarSign, PieChart } from 'lucide-react';

export function ReportPage() {
  const { gameState } = useGameStore();

  if (!gameState) return null;

  const { company, energy, production, reductions, decisions, year } = gameState;

  const emissionBySource = [
    { label: '能源消耗', value: Math.round(company.totalEmission * 0.55) },
    { label: '生产过程', value: Math.round(company.totalEmission * 0.3) },
    { label: '运输物流', value: Math.round(company.totalEmission * 0.1) },
    { label: '办公运营', value: Math.round(company.totalEmission * 0.05) },
  ];

  const historicalData = [
    { label: '基准年', value: Math.round(company.lastYearEmission * 1.2) },
    { label: '去年', value: company.lastYearEmission },
    { label: '今年', value: Math.round(company.totalEmission) },
  ];

  const industryAverage = company.totalEmission * 1.1;
  const industryBest = company.totalEmission * 0.7;

  const completedReductions = reductions.filter((r) => r.status === 'completed');
  const totalReductionAmount = completedReductions.reduce((sum, r) => sum + r.emissionReduction, 0);
  const totalInvested = completedReductions.reduce((sum, r) => sum + r.cost, 0);

  const revenue = production.currentOutput * production.unitRevenue;
  const energyCost = energy.coalPower * energy.coalUnitCost + energy.gasPower * energy.gasUnitCost + energy.greenPower * energy.greenUnitCost;
  const projectCosts = reductions.filter(r => r.status === 'building').reduce((sum, r) => sum + r.cost / r.duration, 0);
  const netProfit = revenue - energyCost - projectCosts;

  const recentDecisions = decisions.slice(-5).reverse();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">排放报表</h1>
        <p className="text-slate-500">第 {year} 年度碳排放与财务数据总览</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="w-4 h-4 text-rose-500" />
            <span className="text-sm text-slate-500">总排放量</span>
          </div>
          <p className="text-2xl font-bold text-rose-600 font-mono">
            {formatEmission(company.totalEmission)}
          </p>
          <p className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
            <TrendingDown className="w-3 h-3" />
            较基准年下降 {((1 - company.totalEmission / (company.lastYearEmission * 1.2)) * 100).toFixed(1)}%
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <PieChart className="w-4 h-4 text-sky-500" />
            <span className="text-sm text-slate-500">排放强度</span>
          </div>
          <p className="text-2xl font-bold text-sky-600 font-mono">
            {company.emissionIntensity.toFixed(2)}
            <span className="text-sm font-normal text-slate-500 ml-1">t/单位</span>
          </p>
          <p className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
            <TrendingDown className="w-3 h-3" />
            优于行业平均 {(1 - company.totalEmission / industryAverage * 100 / 100) * 100 > 0 ? ((1 - company.emissionIntensity / (industryAverage / production.currentOutput)) * 100).toFixed(1) : 0}%
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <span className="text-sm text-slate-500">年度营收</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 font-mono">
            {formatCurrency(revenue)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            净利润 {formatCurrency(netProfit)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown className="w-4 h-4 text-violet-500" />
            <span className="text-sm text-slate-500">累计减排</span>
          </div>
          <p className="text-2xl font-bold text-violet-600 font-mono">
            {formatEmission(totalReductionAmount)}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            投资 {formatCurrency(totalInvested)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card title="排放来源分布" icon="📊" className="col-span-2">
          <div className="h-56">
            <BarChart data={emissionBySource} height={200} />
          </div>
        </Card>

        <Card title="行业对比" icon="🏆">
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">行业领先</span>
                <span className="text-emerald-600 font-medium">
                  {formatEmission(industryBest)}
                </span>
              </div>
              <div className="w-full h-2 bg-emerald-100 rounded-full">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: '30%' }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">我司水平</span>
                <span className="text-sky-600 font-medium font-bold">
                  {formatEmission(company.totalEmission)}
                </span>
              </div>
              <div className="w-full h-2 bg-sky-100 rounded-full">
                <div
                  className="h-full bg-sky-500 rounded-full"
                  style={{ width: '50%' }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">行业平均</span>
                <span className="text-amber-600 font-medium">
                  {formatEmission(industryAverage)}
                </span>
              </div>
              <div className="w-full h-2 bg-amber-100 rounded-full">
                <div
                  className="h-full bg-amber-500 rounded-full"
                  style={{ width: '70%' }}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <Badge variant={company.totalEmission <= industryAverage ? 'success' : 'warning'}>
                  {company.totalEmission <= industryAverage ? '优于平均' : '高于平均'}
                </Badge>
                <span className="text-xs text-slate-500">
                  距离行业领先还有 {formatEmission(company.totalEmission - industryBest)} 减排空间
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card title="历史排放趋势" icon="📈">
          <div className="h-48">
            <BarChart data={historicalData} height={160} />
          </div>
        </Card>

        <Card title="能源结构" icon="⚡">
          <div className="space-y-6 pt-2">
            <ComparisonBar
              labels={['煤电', '气电', '绿电']}
              values={[energy.coalPower, energy.gasPower, energy.greenPower]}
              colors={['#64748b', '#f59e0b', '#10b981']}
              height={40}
            />

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-slate-50 rounded-xl">
                <p className="text-2xl font-bold text-slate-700 font-mono">
                  {((energy.coalPower / (energy.coalPower + energy.gasPower + energy.greenPower)) * 100).toFixed(0)}%
                </p>
                <p className="text-xs text-slate-500">煤电占比</p>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl">
                <p className="text-2xl font-bold text-amber-600 font-mono">
                  {((energy.gasPower / (energy.coalPower + energy.gasPower + energy.greenPower)) * 100).toFixed(0)}%
                </p>
                <p className="text-xs text-amber-600">气电占比</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl">
                <p className="text-2xl font-bold text-emerald-600 font-mono">
                  {((energy.greenPower / (energy.coalPower + energy.gasPower + energy.greenPower)) * 100).toFixed(0)}%
                </p>
                <p className="text-xs text-emerald-600">绿电占比</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card title="财务报表" icon="💰">
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600">营业收入</span>
              <span className="font-mono font-medium text-emerald-600">+{formatCurrency(revenue)}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600">能源成本</span>
              <span className="font-mono font-medium text-rose-600">-{formatCurrency(energyCost)}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-600">减排项目投资</span>
              <span className="font-mono font-medium text-rose-600">-{formatCurrency(projectCosts)}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="font-semibold text-slate-800">净利润</span>
              <span className={`font-mono font-bold text-lg ${netProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {netProfit >= 0 ? '+' : ''}{formatCurrency(netProfit)}
              </span>
            </div>
          </div>
        </Card>

        <Card title="近期决策记录" icon="📝">
          {recentDecisions.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <p className="text-sm">暂无决策记录</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentDecisions.map((decision) => (
                <div
                  key={decision.id}
                  className="p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <Badge size="sm" variant="default">
                      {decision.category}
                    </Badge>
                    <span className="text-xs text-slate-400">第 {decision.year} 年</span>
                  </div>
                  <p className="text-sm text-slate-700">{decision.description}</p>
                  <div className="flex gap-3 mt-2 text-xs">
                    <span className={decision.impact.cash >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      资金 {decision.impact.cash >= 0 ? '+' : ''}{formatCurrency(decision.impact.cash)}
                    </span>
                    <span className={decision.impact.emission <= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      排放 {decision.impact.emission <= 0 ? '+' : ''}{(decision.impact.emission / 1000).toFixed(1)}k 吨
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
