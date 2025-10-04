import { TaskCard } from '../TaskCard';

export default function TaskCardExample() {
  const tasks = [
    {
      id: '1',
      title: 'مراجعة التقرير الشهري',
      description: 'إنهاء مراجعة التقرير المالي وإرساله للمدير',
      category: 'عمل',
      completed: false,
      dueDate: 'اليوم 3:00 م',
      recurrence: 'شهري'
    },
    {
      id: '2',
      title: 'تمارين الصباح',
      category: 'رياضة',
      completed: true,
      recurrence: 'يومي'
    },
    {
      id: '3',
      title: 'دراسة React Advanced Patterns',
      description: 'قراءة الفصل الثالث عن Custom Hooks',
      category: 'دراسة',
      completed: false,
      dueDate: 'غداً'
    }
  ];

  return (
    <div className="space-y-3 p-6 bg-background max-w-2xl">
      {tasks.map(task => (
        <TaskCard key={task.id} {...task} />
      ))}
    </div>
  );
}
