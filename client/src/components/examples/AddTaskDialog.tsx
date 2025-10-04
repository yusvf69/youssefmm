import { AddTaskDialog } from '../AddTaskDialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useState } from 'react';

export default function AddTaskDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-6 bg-background">
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4 ml-2" />
        إضافة مهمة
      </Button>
      <AddTaskDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}
