import { TransactionItem } from '../TransactionItem';
import { Card } from '@/components/ui/card';

export default function TransactionItemExample() {
  const transactions = [
    {
      id: '1',
      type: 'income' as const,
      amount: 5000,
      category: 'راتب',
      description: 'راتب شهر يناير',
      date: 'اليوم',
      walletType: 'بنك'
    },
    {
      id: '2',
      type: 'expense' as const,
      amount: 350,
      category: 'مستلزمات',
      description: 'تسوق من السوبر ماركت',
      date: 'أمس',
      walletType: 'نقدي'
    },
    {
      id: '3',
      type: 'expense' as const,
      amount: 150,
      category: 'مواصلات',
      description: 'بنزين السيارة',
      date: 'قبل يومين',
      walletType: 'بطاقة'
    },
    {
      id: '4',
      type: 'expense' as const,
      amount: 200,
      category: 'طعام',
      description: 'عشاء في مطعم',
      date: 'قبل 3 أيام',
      walletType: 'نقدي'
    }
  ];

  return (
    <Card className="p-4 max-w-xl space-y-2 bg-background">
      <h3 className="font-semibold mb-3">آخر العمليات</h3>
      {transactions.map(transaction => (
        <TransactionItem key={transaction.id} {...transaction} />
      ))}
    </Card>
  );
}
