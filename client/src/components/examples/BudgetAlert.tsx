import { BudgetAlert } from '../BudgetAlert';

export default function BudgetAlertExample() {
  return (
    <div className="space-y-4 p-6 bg-background max-w-xl">
      <BudgetAlert
        category="مصاريف منزلية"
        spent={2850}
        limit={3000}
        severity="warning"
        message="اقتربت من حد الميزانية الشهرية"
      />
      <BudgetAlert
        category="ترفيه"
        spent={1200}
        limit={1000}
        severity="danger"
        message="تجاوزت حد الميزانية! قد يؤثر على المدفوعات الأساسية"
      />
      <BudgetAlert
        category="مواصلات"
        spent={450}
        limit={800}
        severity="success"
        message="إنفاق معتدل - استمر على هذا النحو!"
      />
    </div>
  );
}
