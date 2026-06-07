import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Card, Button, Badge } from '@/components/Layout/GameLayout';
import { PieChart } from '@/components/Charts/Charts';
import { formatCurrency, formatEmission, calculateEnergyCost, calculateEnergyEmission } from '@/engine/gameEngine';
import { Zap, DollarSign, TrendingUp, TrendingDown, Plus, Minus } from 'lucide-react';

export function EnergyPage() {
  const { gameState, updateEnergy, buyCarbonQuota, sellCarbonQuota } = useGameStore();
  const [quotaAmount, setQuotaAmount] = useState(1000);

  if (!gameState) return null;

  const { energy, company } = gameState;

  const energyData = [
    { label: '煤电', value: energy.coalPower, color: '#64748b' },
    { label: '气电', value: energy.gasPower, color: '#f59e0b' },
    { label: '绿电', value: energy.greenPower, color: '#10b981' },
  ];

  const totalEnergy = energy.coalPower + energy.gasPower + energy.greenPower;
  const totalCost = calculateEnergyCost(energy);
  const totalEmission = calculateEnergyEmission(energy);
  const greenPercentage = totalEnergy > 0 ? (energy.greenPower / totalEnergy) * 100 : 0;

  const handleEnergyChange = (type: 'coal' | 'gas' | 'green', delta: number) => {
    const newCoal = type === 'coal' ? Math.max(0, energy.coalPower + delta) : energy.coalPower;
    const newGas = type === 'gas' ? Math.max(0, energy.gasPower + delta) : energy.gasPower;
    const newGreen = type === 'green' ? Math.max(0, energy.greenPower + delta) : energy.greenPower;
    updateEnergy(newCoal, newGas, newGreen);
  };

  const handleBuyQuota = () => {
    const cost = quotaAmount * energy.carbonPrice;
    if (company.cash >= cost) {
      buyCarbonQuota(quotaAmount);
    }
  };

  const handleSellQuota = () => {
    if (company.carbonQuota >= quotaAmount) {
      sellCarbonQuota(quotaAmount);
    }
  };

  const energySources = [
    { type: 'coal' as const, name: '煤电', icon: '⚫', color: 'slate', unitCost: energy.coalUnitCost, emissionFactor: energy.coalEmissionFactor, value: energy.coalPower },
    { type: 'gas' as const, name: '天然气发电', icon: '🟠', color: 'amber', unitCost: energy.gasUnitCost, emissionFactor: energy.gasEmissionFactor, value: energy.gasPower },
    { type: 'green' as const, name: '可再生能源', icon: '🟢', color: 'emerald', unitCost: energy.greenUnitCost, emissionFactor: 0, value: energy.greenPower },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">能源采购</h1>
        <p className="text-slate-500">调整能源结构，平衡成本与排放</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-amber-500" />
            <span className="text-sm text-slate-500">能源总消耗</span>
          </div>
          <p className="text-2xl font-bold text-slate-800 font-mono">
            {totalEnergy.toLocaleString()} <span className="text-base font-normal text-slate-500">MWh</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <span className="text-sm text-slate-500">年度能源成本</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 font-mono">
            {formatCurrency(totalCost)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-rose-500" />
            <span className="text-sm text-slate-500">能源碳排放</span>
          </div>
          <p className="text-2xl font-bold text-rose-600 font-mono">
            {formatEmission(totalEmission)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card title="能源结构" icon="📊" className="col-span-1">
          <div className="flex justify-center py-4">
            <PieChart data={energyData} size={200} thickness={36} />
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">绿电占比</span>
              <Badge variant={greenPercentage >= 50 ? 'success' : greenPercentage >= 30 ? 'warning' : 'danger'}>
                {greenPercentage.toFixed(1)}%
              </Badge>
            </div>
          </div>
        </Card>

        <Card title="能源采购调整" icon="⚙️" className="col-span-2">
          <div className="space-y-6">
            {energySources.map((source) => (
              <div key={source.type} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{source.icon}</span>
                    <div>
                      <h4 className="font-medium text-slate-800">{source.name}</h4>
                      <p className="text-xs text-slate-500">
                        单位成本 {source.unitCost} 元/MWh ·
                        排放因子 {source.emissionFactor} t/MWh
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold font-mono text-slate-800">
                      {source.value.toLocaleString()}
                      <span className="text-sm font-normal text-slate-500 ml-1">MWh</span>
                    </p>
                    <p className="text-xs text-amber-600">
                      费用: {formatCurrency(source.value * source.unitCost)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEnergyChange(source.type, -1000)}
                    icon={<Minus className="w-4 h-4" />}
                  >
                    -1000
                  </Button>
                  <div className="flex-1">
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          source.type === 'coal' ? 'bg-slate-500' :
                          source.type === 'gas' ? 'bg-amber-500' :
                          'bg-emerald-500'
                        }`}
                        style={{ width: `${(source.value / totalEnergy) * 100}%` }}
                      />
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEnergyChange(source.type, 1000)}
                    icon={<Plus className="w-4 h-4" />}
                  >
                    +1000
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-100">
            <div className="flex items-start gap-3">
              <span className="text-2xl">💡</span>
              <div>
                <h5 className="font-medium text-emerald-800 mb-1">减排提示</h5>
                <p className="text-sm text-emerald-700">
                  增加绿电比例可以有效降低碳排放，虽然单位成本较高，但能帮助你完成减排目标并获得政府奖励。
                  可以在减排项目中投资太阳能来降低绿电采购成本。
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card title="碳配额交易" icon="💰" subtitle="全国碳市场实时交易">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div>
                <p className="text-sm text-slate-500">当前碳价</p>
                <p className="text-2xl font-bold text-slate-800 font-mono">
                  ¥{energy.carbonPrice}
                  <span className="text-sm font-normal text-slate-500 ml-1">/吨</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500">持有配额</p>
                <p className="text-2xl font-bold text-emerald-600 font-mono">
                  {company.carbonQuota.toLocaleString()}
                  <span className="text-sm font-normal text-slate-500 ml-1">吨</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-600 whitespace-nowrap">交易数量:</span>
              <div className="flex-1 flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setQuotaAmount(Math.max(100, quotaAmount - 500))}
                  icon={<Minus className="w-3 h-3" />}
                >
                  -500
                </Button>
                <input
                  type="number"
                  value={quotaAmount}
                  onChange={(e) => setQuotaAmount(Math.max(0, Number(e.target.value)))}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-center font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setQuotaAmount(quotaAmount + 500)}
                  icon={<Plus className="w-3 h-3" />}
                >
                  +500
                </Button>
              </div>
              <span className="text-sm text-slate-500 whitespace-nowrap">吨</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="primary"
                onClick={handleBuyQuota}
                disabled={company.cash < quotaAmount * energy.carbonPrice}
              >
                购买配额
                <span className="block text-xs opacity-80">
                  花费 {formatCurrency(quotaAmount * energy.carbonPrice)}
                </span>
              </Button>
              <Button
                variant="secondary"
                onClick={handleSellQuota}
                disabled={company.carbonQuota < quotaAmount}
              >
                出售配额
                <span className="block text-xs opacity-80">
                  获得 {formatCurrency(quotaAmount * energy.carbonPrice)}
                </span>
              </Button>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl">
            <h4 className="font-medium text-slate-700 mb-3">配额说明</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2">
                <span className="text-emerald-500">•</span>
                碳配额是政府分配的碳排放许可额度
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500">•</span>
                年末排放超过配额需要购买，低于可出售获利
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500">•</span>
                碳价随市场波动，把握时机可获得额外收益
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-500">•</span>
                减排项目是降低排放的根本解决方案
              </li>
            </ul>

            <div className="mt-4 pt-4 border-t border-slate-200">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">当前排放</span>
                <span className="font-medium text-rose-600">{formatEmission(company.totalEmission)}</span>
              </div>
              <div className="flex justify-between text-sm mt-1">
                <span className="text-slate-500">配额缺口/盈余</span>
                <span className={`font-medium ${company.carbonQuota >= company.totalEmission ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {company.carbonQuota >= company.totalEmission ? '+' : ''}
                  {(company.carbonQuota - company.totalEmission).toLocaleString()} 吨
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
