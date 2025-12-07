'use client';
import { useState } from 'react';
import TaskOverview from "@/components/TaskOverview";
import { useAppStore } from '@/lib/store';
import TaskItem from '@/components/TaskItem';
import { TaskStatus } from '@/types';

export default function Home() {
  const [selectedFilter, setSelectedFilter] = useState<TaskStatus | 'ALL_EVENTS' | null>('TODO');
  const tasks = useAppStore((state) => state.tasks);

  const filteredTasks = tasks.filter(t => {
      if (!selectedFilter) return false;
      return t.status === selectedFilter;
  });

  return (
    <div>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Dashboard</h1>
        <p style={{ color: 'var(--color-text-light)' }}>Here's what's happening today.</p>
      </header>

      <TaskOverview 
         onSelectFilter={setSelectedFilter} 
         selectedFilter={selectedFilter}
      />

      <div style={{ marginTop: '2rem' }}>
        <h3 style={{ marginBottom: '1rem', textTransform: 'capitalize' }}>
            {selectedFilter ? selectedFilter.replace('_', ' ').toLowerCase() : 'Select a card above'}
        </h3>
        
        {filteredTasks.length === 0 ? (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-light)' }}>
                <p>No tasks found for this status.</p>
            </div>
        ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {filteredTasks.map(task => (
                    <TaskItem key={task.id} task={task} />
                ))}
            </div>
        )}
      </div>
    </div>
  );
}
