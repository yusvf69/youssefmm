import { StatCard } from '../StatCard';
import { CheckCircle2, FileText, Wallet, Trophy } from 'lucide-react';

export default function StatCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-6 bg-background">
      <StatCard
        title="المهام اليوم"
        value={8}
        icon={CheckCircle2}
        trend={{ value: 12, isPositive: true }}
      />
      <StatCard
        title="الملاحظات"
        value={24}
        icon={FileText}
      />
      <StatCard
        title="الرصيد الحالي"
        value="5,240 ج.م"
        icon={Wallet}
        trend={{ value: 8, isPositive: false }}
      />
      <StatCard
        title="النقاط"
        value={1850}
        icon={Trophy}
        trend={{ value: 25, isPositive: true }}
      />
    </div>
  );
}
