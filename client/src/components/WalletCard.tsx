import { Card } from "@/components/ui/card";
import { Wallet, CreditCard, Landmark } from "lucide-react";
import { cn } from "@/lib/utils";

interface WalletCardProps {
  type: "نقدي" | "بطاقة" | "بنك";
  balance: number;
  currency?: string;
}

const walletIcons = {
  "نقدي": Wallet,
  "بطاقة": CreditCard,
  "بنك": Landmark
};

const walletColors = {
  "نقدي": "from-chart-2/20 to-chart-2/5 border-chart-2/30",
  "بطاقة": "from-chart-1/20 to-chart-1/5 border-chart-1/30",
  "بنك": "from-chart-3/20 to-chart-3/5 border-chart-3/30"
};

export function WalletCard({ type, balance, currency = "ج.م" }: WalletCardProps) {
  const Icon = walletIcons[type];

  return (
    <Card
      className={cn(
        "p-4 bg-gradient-to-br hover-elevate transition-all min-w-[200px]",
        walletColors[type]
      )}
      data-testid={`card-wallet-${type}`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="p-2 rounded-lg bg-background/50">
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-sm font-medium">{type}</span>
        </div>
        
        <div>
          <p className="text-xs text-muted-foreground">الرصيد</p>
          <p className="text-2xl font-bold" data-testid={`text-balance-${type}`}>
            {balance.toLocaleString('ar-EG')} {currency}
          </p>
        </div>
      </div>
    </Card>
  );
}
