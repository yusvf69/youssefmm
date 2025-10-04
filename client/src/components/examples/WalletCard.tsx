import { WalletCard } from '../WalletCard';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export default function WalletCardExample() {
  return (
    <ScrollArea className="w-full whitespace-nowrap p-6 bg-background">
      <div className="flex gap-4">
        <WalletCard type="نقدي" balance={1500} />
        <WalletCard type="بطاقة" balance={3240} />
        <WalletCard type="بنك" balance={8600} />
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  );
}
