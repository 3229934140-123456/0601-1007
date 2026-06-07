import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Card, Button, Badge, ProgressBar } from '@/components/Layout/GameLayout';
import { formatCurrency, formatEmission } from '@/engine/gameEngine';
import type { ProjectCategory, TechRarity } from '@/types/game';
import { Leaf, Zap, Wrench, Clock, Check, Lock } from 'lucide-react';
import { cn } from '@/lib/utils';

const categoryLabels: Record<ProjectCategory, string> = {
  equipment: '设备改造',
  process: '工艺优化',
  management: '管理提升',
};

const rarityColors: Record<TechRarity, string> = {
  common: 'from-slate-400 to-slate-500',
  rare: 'from-sky-400 to-blue-500',
  legendary: 'from-amber-400 to-orange-500',
};

const rarityLabels: Record<TechRarity, string> = {
  common: '普通',
  rare: '稀有',
  legendary: '传说',
};

export function ReductionPage() {
  const { gameState, startProject, equipTechCard, unequipTechCard } = useGameStore();
  const [activeTab, setActiveTab] = useState<'projects' | 'tech'>('projects');
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory | 'all'>('all');

  if (!gameState) return null;

  const { reductions, techCards, company } = gameState;

  const filteredProjects = selectedCategory === 'all'
    ? reductions
    : reductions.filter((p) => p.category === selectedCategory);

  const completedProjects = reductions.filter((p) => p.status === 'completed').length;
  const buildingProjects = reductions.filter((p) => p.status === 'building').length;
  const totalReduction = reductions
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + p.emissionReduction, 0);

  const equippedCount = techCards.filter((c) => c.equipped).length;
  const unlockedCount = techCards.filter((c) => c.unlocked).length;

  const budgetRemaining = company.annualBudget - company.budgetUsed;

  const handleStartProject = (projectId: string) => {
    startProject(projectId);
  };

  const handleToggleTech = (cardId: string, equipped: boolean) => {
    if (equipped) {
      unequipTechCard(cardId);
    } else {
      equipTechCard(cardId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">减排项目</h1>
          <p className="text-slate-500">投资绿色技术，降低碳排放</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-slate-500">年度预算剩余</p>
            <p className="text-lg font-bold text-emerald-600 font-mono">
              {formatCurrency(budgetRemaining)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Leaf className="w-4 h-4 text-emerald-500" />
            <span className="text-sm text-slate-500">已完成项目</span>
          </div>
          <p className="text-2xl font-bold text-emerald-600 font-mono">
            {completedProjects}
            <span className="text-sm font-normal text-slate-500 ml-1">个</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Wrench className="w-4 h-4 text-amber-500" />
            <span className="text-sm text-slate-500">建设中</span>
          </div>
          <p className="text-2xl font-bold text-amber-600 font-mono">
            {buildingProjects}
            <span className="text-sm font-normal text-slate-500 ml-1">个</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-sky-500" />
            <span className="text-sm text-slate-500">年减排量</span>
          </div>
          <p className="text-2xl font-bold text-sky-600 font-mono">
            {formatEmission(totalReduction)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-violet-500" />
            <span className="text-sm text-slate-500">技术卡解锁</span>
          </div>
          <p className="text-2xl font-bold text-violet-600 font-mono">
            {unlockedCount}
            <span className="text-sm font-normal text-slate-500 ml-1">/ {techCards.length}</span>
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          variant={activeTab === 'projects' ? 'primary' : 'outline'}
          onClick={() => setActiveTab('projects')}
          icon={<Leaf className="w-4 h-4" />}
        >
          减排项目
        </Button>
        <Button
          variant={activeTab === 'tech' ? 'primary' : 'outline'}
          onClick={() => setActiveTab('tech')}
          icon={<Zap className="w-4 h-4" />}
        >
          技术卡 ({equippedCount}/3)
        </Button>
      </div>

      {activeTab === 'projects' ? (
        <>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={selectedCategory === 'all' ? 'primary' : 'ghost'}
              onClick={() => setSelectedCategory('all')}
            >
              全部
            </Button>
            <Button
              size="sm"
              variant={selectedCategory === 'equipment' ? 'primary' : 'ghost'}
              onClick={() => setSelectedCategory('equipment')}
            >
              设备改造
            </Button>
            <Button
              size="sm"
              variant={selectedCategory === 'process' ? 'primary' : 'ghost'}
              onClick={() => setSelectedCategory('process')}
            >
              工艺优化
            </Button>
            <Button
              size="sm"
              variant={selectedCategory === 'management' ? 'primary' : 'ghost'}
              onClick={() => setSelectedCategory('management')}
            >
              管理提升
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {filteredProjects.map((project) => {
              const canAfford = budgetRemaining >= project.cost;
              const isAvailable = project.status === 'available';
              const isBuilding = project.status === 'building';
              const isCompleted = project.status === 'completed';

              return (
                <Card
                  key={project.id}
                  className={cn(
                    'transition-all',
                    isCompleted && 'border-emerald-200 bg-emerald-50/30'
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      'w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0',
                      isCompleted ? 'bg-emerald-100' :
                      isBuilding ? 'bg-amber-100' : 'bg-slate-100'
                    )}>
                      {project.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-slate-800">{project.name}</h4>
                        <Badge
                          size="sm"
                          variant={
                            isCompleted ? 'success' :
                            isBuilding ? 'warning' : 'default'
                          }
                        >
                          {isCompleted ? '已完成' : isBuilding ? '建设中' : '可投资'}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500 mb-3 line-clamp-2">
                        {project.description}
                      </p>

                      <div className="grid grid-cols-3 gap-2 mb-3">
                        <div className="text-center bg-slate-50 rounded-lg p-2">
                          <p className="text-xs text-slate-500">投资成本</p>
                          <p className="text-sm font-bold text-amber-600 font-mono">
                            {formatCurrency(project.cost)}
                          </p>
                        </div>
                        <div className="text-center bg-slate-50 rounded-lg p-2">
                          <p className="text-xs text-slate-500">年减排量</p>
                          <p className="text-sm font-bold text-emerald-600 font-mono">
                            {formatEmission(project.emissionReduction)}
                          </p>
                        </div>
                        <div className="text-center bg-slate-50 rounded-lg p-2">
                          <p className="text-xs text-slate-500">建设周期</p>
                          <p className="text-sm font-bold text-sky-600 font-mono">
                            {project.duration}年
                          </p>
                        </div>
                      </div>

                      {isBuilding && (
                        <div className="mb-3">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-500">建设进度</span>
                            <span className="text-amber-600 font-medium">
                              {project.progress.toFixed(0)}%
                            </span>
                          </div>
                          <ProgressBar value={project.progress} color="amber" size="sm" />
                        </div>
                      )}

                      {isAvailable && (
                        <Button
                          size="sm"
                          variant={canAfford ? 'primary' : 'secondary'}
                          onClick={() => handleStartProject(project.id)}
                          disabled={!canAfford}
                          className="w-full"
                        >
                          {canAfford ? '启动项目' : '预算不足'}
                        </Button>
                      )}

                      {isCompleted && (
                        <div className="flex items-center justify-center gap-2 py-2 text-emerald-600">
                          <Check className="w-4 h-4" />
                          <span className="text-sm font-medium">项目已投产，持续减排中</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <Card title="技术卡说明" icon="🔬">
            <div className="flex items-center gap-4">
              <p className="text-sm text-slate-600 flex-1">
                技术卡可以提供额外的增益效果。解锁技术卡需要满足特定条件，
                最多同时装备 3 张技术卡。合理搭配技术卡可以最大化减排与收益。
              </p>
              <div className="flex gap-2">
                {[1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className={cn(
                      'w-16 h-20 rounded-lg border-2 border-dashed flex items-center justify-center',
                      slot <= equippedCount
                        ? 'border-emerald-400 bg-emerald-50'
                        : 'border-slate-200 bg-slate-50'
                    )}
                  >
                    {slot <= equippedCount ? (
                      <span className="text-xl">⚡</span>
                    ) : (
                      <span className="text-slate-400 text-sm">槽位{slot}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-3 gap-4">
            {techCards.map((card) => {
              const canEquip = card.unlocked && !card.equipped && equippedCount < 3;

              return (
                <Card
                  key={card.id}
                  className={cn(
                    'relative overflow-hidden transition-all',
                    !card.unlocked && 'opacity-60',
                    card.equipped && 'ring-2 ring-emerald-400'
                  )}
                >
                  <div className={cn(
                    'absolute top-0 right-0 h-16 w-16 opacity-10',
                    `bg-gradient-to-br ${rarityColors[card.rarity]}`
                  )} />

                  <div className="flex items-start gap-3 mb-3">
                    <div className={cn(
                      'w-12 h-12 rounded-xl flex items-center justify-center text-2xl',
                      `bg-gradient-to-br ${rarityColors[card.rarity]}`,
                      !card.unlocked && 'grayscale'
                    )}>
                      {card.unlocked ? card.icon : <Lock className="w-5 h-5 text-white" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-800">{card.name}</h4>
                        <Badge
                          size="sm"
                          variant={
                            card.rarity === 'legendary' ? 'warning' :
                            card.rarity === 'rare' ? 'info' : 'default'
                          }
                        >
                          {rarityLabels[card.rarity]}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500">{card.effect}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mb-4">{card.description}</p>

                  {!card.unlocked ? (
                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        解锁条件: {card.unlockCondition}
                      </p>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant={card.equipped ? 'secondary' : 'primary'}
                      onClick={() => handleToggleTech(card.id, card.equipped)}
                      disabled={!canEquip && !card.equipped}
                      className="w-full"
                    >
                      {card.equipped ? '卸下装备' : canEquip ? '装备技术卡' : '槽位已满'}
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
