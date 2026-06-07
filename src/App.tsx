import { GameLayout } from '@/components/Layout/GameLayout';
import { useGameStore } from '@/store/gameStore';
import { StartScreen } from '@/pages/StartScreen';
import { OverviewPage } from '@/pages/OverviewPage';
import { EnergyPage } from '@/pages/EnergyPage';
import { ProductionPage } from '@/pages/ProductionPage';
import { ReductionPage } from '@/pages/ReductionPage';
import { PolicyPage } from '@/pages/PolicyPage';
import { ReportPage } from '@/pages/ReportPage';
import { SettlementPage } from '@/pages/SettlementPage';

function GameContent() {
  const { currentPage } = useGameStore();

  switch (currentPage) {
    case 'start':
      return <StartScreen />;
    case 'overview':
      return <OverviewPage />;
    case 'energy':
      return <EnergyPage />;
    case 'production':
      return <ProductionPage />;
    case 'reduction':
      return <ReductionPage />;
    case 'policy':
      return <PolicyPage />;
    case 'report':
      return <ReportPage />;
    case 'settlement':
      return <SettlementPage />;
    default:
      return <StartScreen />;
  }
}

export default function App() {
  return (
    <GameLayout>
      <GameContent />
    </GameLayout>
  );
}
