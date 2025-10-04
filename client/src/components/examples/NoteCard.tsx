import { NoteCard } from '../NoteCard';

export default function NoteCardExample() {
  const notes = [
    {
      id: '1',
      title: 'أفكار للمشروع الجديد',
      content: 'يجب التركيز على تجربة المستخدم وجعل التطبيق سهل الاستخدام. أيضاً يجب إضافة ميزة المزامنة التلقائية.',
      type: 'text' as const,
      createdAt: 'اليوم 10:30 ص'
    },
    {
      id: '2',
      title: 'ملاحظة صوتية - اجتماع العمل',
      type: 'audio' as const,
      linkedTask: 'مراجعة التقرير',
      createdAt: 'أمس 2:15 م'
    },
    {
      id: '3',
      title: 'قائمة المشتريات',
      content: 'حليب، خبز، بيض، خضروات، فواكه',
      type: 'text' as const,
      createdAt: 'قبل يومين'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 bg-background max-w-4xl">
      {notes.map(note => (
        <NoteCard key={note.id} {...note} />
      ))}
    </div>
  );
}
