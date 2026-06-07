import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Card, Button } from '@/components/Layout/GameLayout';
import { GaugeChart } from '@/components/Charts/Charts';
import { formatCurrency, formatEmission, calculateProductionRevenue, calculateProductionEmission } from '@/engine/gameEngine';
import { Factory, TrendingUp, DollarSign, Cloud, Target, AlertTriangle } from 'lucide-react';

export function ProductionPage() {
  const { gameState, updateProduction } = useGameStore();
  const [inputValue, setInputValue] = useState<number>(0);

  if (!gameState) return null;

  const { production, company } = gameState;

  const revenue = calculateProductionRevenue(production);
  const emission = calculateProductionEmission(production);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    setInputValue(value);
    updateProduction(value);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Math.min(production.maxCapacity, Math.max(0, Number(e.target.value)));
    setInputValue(value);
    updateProduction(value);
  };

  const setOutput = (percentage: number) => {
    const value = Math.round(production.maxCapacity * percentage);
    setInputValue(value);
    updateProduction(value);
  };

  const utilizationColor = production.utilizationRate >= 90 ? 'rose' : production.utilizationRate >= 70 ? 'emerald' : 'amber';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">生产排程</h1>
        <p className="text-slate-500">调整产量与产能，平衡营收与排放</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Factory className="w-4 h-4 text-sky-500" />
            <span className="text-sm text-slate-500">当前产量</span>
          </div>
          <p className="text-2xl font-bold text-slate-800 font-mono">
            {production.currentOutput.toLocaleString()}
            <span className="text-sm font-normal text-slate-500 ml-1">单位</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <span className="text-sm text-slate-500">预计营收</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 font-mono">
            {formatCurrency(revenue)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Cloud className="w-4 h-4 text-rose-500" />
            <span className="text-sm text-slate-500">生产排放</span>
          </div>
          <p className="text-2xl font-bold text-rose-600 font-mono">
            {formatEmission(emission)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Target className="w-4 h-4 text-amber-500" />
            <span className="text-sm text-slate-500">单位排放</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 font-mono">
            {production.unitEmission.toFixed(2)}
            <span className="text-sm font-normal text-slate-500 ml-1">t/单位</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card title="产能利用率" icon="📊" className="col-span-1">
          <div className="flex justify-center py-4">
            <GaugeChart
              value={production.utilizationRate}
              max={100}
              size={200}
              label="产能利用率"
            />
          </div>
          <div className="text-center mt-4">
            <p className="text-sm text-slate-500">
              最大产能: <span className="font-medium text-slate-700">{production.maxCapacity.toLocaleString()} 单位</span>
            </p>
          </div>
        </Card>

        <Card title="产量调节" icon="⚙️" className="col-span-2">
          <div className="space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">
                  设定年度产量
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={production.currentOutput}
                    onChange={handleInputChange}
                    className="w-40 px-4 py-2 border border-slate-200 rounded-lg text-lg font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    min={0}
                    max={production.maxCapacity}
                  />
                  <span className="text-slate-500">单位 / 年</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500">单台营收</p>
                <p className="text-xl font-bold text-emerald-600 font-mono">
                  ¥{production.unitRevenue}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <input
                type="range"
                min={0}
                max={production.maxCapacity}
                value={production.currentOutput}
                onChange={handleSliderChange}
                className="w-full h-3 bg-slate-200 rounded-full appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-xs text-slate-500">
                <span>0</span>
                <span>{Math.round(production.maxCapacity * 0.25).toLocaleString()}</span>
                <span>{Math.round(production.maxCapacity * 0.5).toLocaleString()}</span>
                <span>{Math.round(production.maxCapacity * 0.75).toLocaleString()}</span>
                <span>{production.maxCapacity.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <span className="text-sm text-slate-500 flex items-center">快捷设置:</span>
              <Button size="sm" variant="outline" onClick={() => setOutput(0.5)}>
                50%
              </Button>
              <Button size="sm" variant="outline" onClick={() => setOutput(0.7)}>
                70%
              </Button>
              <Button size="sm" variant="outline" onClick={() => setOutput(0.85)}>
                85%
              </Button>
              <Button size="sm" variant="outline" onClick={() => setOutput(1)}>
                满负荷
              </Button>
            </div>

            <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-100">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h5 className="font-medium text-amber-800 mb-1">经营提示</h5>
                  <p className="text-sm text-amber-700">
                    提高产量可以增加营收，但也会增加碳排放。过高的产能利用率可能导致设备损耗加快，
                    建议维持在 70-90% 的健康区间。通过减排项目可以降低单位产品排放。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Card title="产量与营收关系" icon="💰">
          <div className="h-40 flex items-end justify-around gap-2 px-4">
            {[0.2, 0.4, 0.6, 0.8, 1].map((ratio, index) => {
              const output = production.maxCapacity * ratio;
              const rev = output * production.unitRevenue;
              const isCurrent = Math.abs(production.currentOutput - output) < production.maxCapacity * 0.05;
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <span className={`text-xs font-mono mb-1 ${isCurrent ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}>
                    {(rev / 10000).toFixed(0)}万
                  </span>
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      isCurrent
                        ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-lg shadow-emerald-200'
                        : 'bg-gradient-to-t from-slate-300 to-slate-200'
                    }`}
                    style={{ height: `${ratio * 100}%` }}
                  />
                  <span className="text-xs text-slate-500 mt-2">
                    {(ratio * 100).toFixed(0)}%
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="产量与排放关系" icon="☁️">
          <div className="h-40 flex items-end justify-around gap-2 px-4">
            {[0.2, 0.4, 0.6, 0.8, 1].map((ratio, index) => {
              const output = production.maxCapacity * ratio;
              const emis = output * production.unitEmission;
              const isCurrent = Math.abs(production.currentOutput - output) < production.maxCapacity * 0.05;
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <span className={`text-xs font-mono mb-1 ${isCurrent ? 'text-rose-600 font-bold' : 'text-slate-500'}`}>
                    {(emis / 1000).toFixed(1)}k
                  </span>
                  <div
                    className={`w-full rounded-t-lg transition-all ${
                      isCurrent
                        ? 'bg-gradient-to-t from-rose-600 to-rose-400 shadow-lg shadow-rose-200'
                        : 'bg-gradient-to-t from-slate-300 to-slate-200'
                    }`}
                    style={{ height: `${ratio * 100}%` }}
                  />
                  <span className="text-xs text-slate-500 mt-2">
                    {(ratio * 100).toFixed(0)}%
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Card title="当前年度经营预测" icon="📈">
        <div className="grid grid-cols-4 gap-6">
          <div className="text-center p-4 bg-emerald-50 rounded-xl">
            <p className="text-sm text-emerald-700 mb-1">预计营收</p>
            <p className="text-2xl font-bold text-emerald-600 font-mono">
              {formatCurrency(revenue)}
            </p>
          </div>
          <div className="text-center p-4 bg-rose-50 rounded-xl">
            <p className="text-sm text-rose-700 mb-1">预计总排放</p>
            <p className="text-2xl font-bold text-rose-600 font-mono">
              {formatEmission(company.totalEmission)}
            </p>
          </div>
          <div className="text-center p-4 bg-sky-50 rounded-xl">
            <p className="text-sm text-sky-700 mb-1">排放强度</p>
            <p className="text-2xl font-bold text-sky-600 font-mono">
              {company.emissionIntensity.toFixed(2)}
            </p>
            <p className="text-xs text-sky-500 mt-1">吨/单位产品</p>
          </div>
          <div className="text-center p-4 bg-violet-50 rounded-xl">
            <p className="text-sm text-violet-700 mb-1">目标完成度</p>
            <p className="text-2xl font-bold text-violet-600 font-mono">
              {gameState.governmentTarget.currentReduction >= gameState.governmentTarget.targetReduction ? '达标' : '进行中'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
