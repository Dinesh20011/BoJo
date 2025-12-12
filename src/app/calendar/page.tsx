'use client';
import { useState } from 'react';
import CalendarView from '@/components/CalendarView';
import { useAppStore } from '@/lib/store';
import TaskItem from '@/components/TaskItem';

export default function CalendarPage() {
  const tasks = useAppStore((state) => state.tasks);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  // Filter tasks for the selected date
  // Use local date string (YYYY-MM-DD) to match visual calendar
  const selectedDateStr = selectedDate.toLocaleDateString('en-CA');
  
  const selectedTasks = tasks.filter(t => {
      // Helper to check if a task's full ISO string falls on the selected date
      const isSameDay = (dateStr?: string) => {
          if (!dateStr) return false;
          // Handle potential T-separated ISO or just YYYY-MM-DD
          const d = new Date(dateStr);
          return d.toLocaleDateString('en-CA') === selectedDateStr;
      };

      // 1. Check Due Date
      if (isSameDay(t.dueDate)) return true;

      // 2. Check Created Date (if due date missing OR as alternative if user wants)
      // User requested "use the created at date to filter", implying if I made it today, show it today.
      // So we check EITHER.
      if (isSameDay(t.createdAt)) return true;
      
      return false;
  });

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>Calendar</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        <CalendarView 
            selectedDate={selectedDate} 
            onDateSelect={setSelectedDate}
        />

        <div>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>
             Tasks for {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
          </h3>
          {selectedTasks.length === 0 ? (
             <div className="card" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--color-text-light)' }}>
                 <p>No tasks scheduled for this day.</p>
             </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {selectedTasks.map(task => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
