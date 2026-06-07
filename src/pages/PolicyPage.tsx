import { useGameStore } from '@/store/gameStore';
import { Card, Button, Badge } from '@/components/Layout/GameLayout';
import type { PolicyEvent, EventType } from '@/types/game';
import { FileText, AlertTriangle, Gift, AlertCircle, Check, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

const eventTypeConfig: Record<EventType, { label: string; icon: string; color: string; bgColor: string }> = {
  announcement: { label: '政策公告', icon: '📋', color: 'text-sky-700', bgColor: 'bg-sky-100' },
  inspection: { label: '突击检查', icon: '🔍', color: 'text-amber-700', bgColor: 'bg-amber-100' },
  subsidy: { label: '补贴奖励', icon: '💵', color: 'text-emerald-700', bgColor: 'bg-emerald-100' },
  penalty: { label: '突发事件', icon: '⚠️', color: 'text-rose-700', bgColor: 'bg-rose-100' },
};

export function PolicyPage() {
  const { gameState, resolveEvent } = useGameStore();

  if (!gameState) return null;

  const { currentEvent, policyEvents, governmentTarget, year } = gameState;

  const handleChoice = (choiceId: string) => {
    resolveEvent(choiceId);
  };

  const handleAutoResolve = () => {
    resolveEvent();
  };

  const allEvents = currentEvent
    ? [currentEvent, ...policyEvents]
    : policyEvents;

  const sortedEvents = [...allEvents].sort((a, b) => b.year - a.year);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">政策事件</h1>
          <p className="text-slate-500">关注政策动态，应对突发状况</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <Card title="政府减排目标" icon="🎯" className="col-span-2">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-slate-600">第 {year} 年度目标</span>
                <Badge variant={governmentTarget.currentReduction >= governmentTarget.targetReduction ? 'success' : 'warning'}>
                  {governmentTarget.currentReduction >= governmentTarget.targetReduction ? '已达标' : '进行中'}
                </Badge>
              </div>
              <div className="h-4 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-700',
                    governmentTarget.currentReduction >= governmentTarget.targetReduction
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                      : 'bg-gradient-to-r from-amber-400 to-orange-500'
                  )}
                  style={{ width: `${Math.min(100, (governmentTarget.currentReduction / governmentTarget.targetReduction) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-slate-500">
                  已减排 <span className="font-medium text-slate-700">{governmentTarget.currentReduction.toLocaleString()}</span> 吨
                </span>
                <span className="text-slate-500">
                  目标 <span className="font-medium text-slate-700">{governmentTarget.targetReduction.toLocaleString()}</span> 吨
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-xl">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs text-emerald-700">达标奖励</p>
                  <p className="text-lg font-bold text-emerald-600 font-mono">
                    ¥{(governmentTarget.reward / 10000).toFixed(0)}万
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-rose-50 rounded-xl">
                <div className="w-10 h-10 rounded-lg bg-rose-100 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <p className="text-xs text-rose-700">未达标罚款</p>
                  <p className="text-lg font-bold text-rose-600 font-mono">
                    ¥{(governmentTarget.penalty / 10000).toFixed(0)}万
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card title="当前状态" icon="📊">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">当前年度</span>
              <span className="font-bold text-slate-800">第 {year} 年</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">待处理事件</span>
              <Badge variant={currentEvent ? 'warning' : 'success'}>
                {currentEvent ? '1 个' : '无'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">已处理事件</span>
              <span className="font-medium text-slate-700">{policyEvents.length} 个</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">企业声誉</span>
              <span className="font-medium text-violet-600">{gameState.reputation}</span>
            </div>
          </div>
        </Card>
      </div>

      {currentEvent && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-2xl p-6 shadow-lg shadow-amber-100">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-amber-100 flex items-center justify-center text-3xl flex-shrink-0 animate-pulse">
              {currentEvent.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Badge variant="warning">新事件</Badge>
                <span className="text-sm text-amber-700">第 {currentEvent.year} 年度</span>
              </div>
              <h3 className="text-xl font-bold text-amber-900 mb-2">{currentEvent.title}</h3>
              <p className="text-amber-800 mb-4">{currentEvent.description}</p>

              {currentEvent.choices ? (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-amber-900 mb-3">请选择应对方式:</p>
                  {currentEvent.choices.map((choice) => (
                    <button
                      key={choice.id}
                      onClick={() => handleChoice(choice.id)}
                      className="w-full text-left p-4 bg-white rounded-xl border border-amber-200 hover:border-amber-400 hover:shadow-md transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-800 group-hover:text-amber-700">
                          {choice.text}
                        </span>
                        <span className="text-slate-400 group-hover:text-amber-500">→</span>
                      </div>
                      <div className="flex gap-3 mt-2 text-xs">
                        {choice.effect.cash !== undefined && choice.effect.cash !== 0 && (
                          <span className={choice.effect.cash > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                            {choice.effect.cash > 0 ? '+' : ''}¥{(Math.abs(choice.effect.cash) / 10000).toFixed(0)}万
                          </span>
                        )}
                        {choice.effect.satisfaction !== undefined && choice.effect.satisfaction !== 0 && (
                          <span className={choice.effect.satisfaction > 0 ? 'text-violet-600' : 'text-amber-600'}>
                            满意度 {choice.effect.satisfaction > 0 ? '+' : ''}{choice.effect.satisfaction}
                          </span>
                        )}
                        {choice.effect.reputation !== undefined && choice.effect.reputation !== 0 && (
                          <span className={choice.effect.reputation > 0 ? 'text-sky-600' : 'text-rose-600'}>
                            声誉 {choice.effect.reputation > 0 ? '+' : ''}{choice.effect.reputation}
                          </span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <Button onClick={handleAutoResolve}>
                  <Check className="w-4 h-4" />
                  知道了
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      <Card title="历史事件" icon="📜" subtitle="按时间倒序排列">
        {sortedEvents.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>暂无历史事件记录</p>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-slate-200" />
            <div className="space-y-4">
              {sortedEvents.map((event, index) => {
                const config = eventTypeConfig[event.type];
                const isCurrent = currentEvent?.id === event.id;

                return (
                  <div key={event.id} className="relative pl-14">
                    <div className={cn(
                      'absolute left-4 w-5 h-5 rounded-full border-2 border-white shadow flex items-center justify-center',
                      isCurrent ? 'bg-amber-500' : event.resolved ? 'bg-emerald-500' : 'bg-slate-300'
                    )}>
                      {isCurrent ? (
                        <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                      ) : event.resolved ? (
                        <Check className="w-3 h-3 text-white" />
                      ) : null}
                    </div>

                    <div className={cn(
                      'p-4 rounded-xl border transition-all',
                      isCurrent
                        ? 'bg-amber-50 border-amber-200'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    )}>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge
                          size="sm"
                          variant={
                            event.type === 'subsidy' ? 'success' :
                            event.type === 'penalty' ? 'danger' :
                            event.type === 'inspection' ? 'warning' : 'info'
                          }
                        >
                          {config.label}
                        </Badge>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          第 {event.year} 年
                        </span>
                      </div>
                      <h4 className="font-semibold text-slate-800 mb-1 flex items-center gap-2">
                        <span>{event.icon}</span>
                        {event.title}
                      </h4>
                      <p className="text-sm text-slate-600">{event.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
