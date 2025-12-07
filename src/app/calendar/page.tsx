'use client';
import CalendarView from '@/components/CalendarView';
import { useAppStore } from '@/lib/store';
import TaskItem from '@/components/TaskItem';

export default function CalendarPage() {
  const tasks = useAppStore((state) => state.tasks);
  
  // Show upcoming tasks with due dates sorted
  const upcomingTasks = tasks
    .filter(t => t.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5); // Show top 5

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>Calendar</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', alignItems: 'start' }}>
        <CalendarView />

        <div>
          <h3 style={{ marginBottom: '1rem', fontWeight: 600 }}>Upcoming</h3>
          {upcomingTasks.length === 0 ? (
             <p style={{ color: 'var(--color-text-light)' }}>No upcoming deadlines.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {upcomingTasks.map(task => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
