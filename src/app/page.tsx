'use client';
import { useState } from 'react';
import TaskOverview from "@/components/TaskOverview";
import { useAppStore } from '@/lib/store';
import TaskItem from '@/components/TaskItem';
import { TaskStatus } from '@/types';
import DateFilter from '@/components/DateFilter';

export default function Home() {
  const [selectedFilter, setSelectedFilter] = useState<TaskStatus | 'ALL_EVENTS' | null>(null);
  
  // Date Range State
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  
  const tasks = useAppStore((state) => state.tasks);

  // Filter tasks by date range
  const tasksInDateRange = tasks.filter(t => {
      const taskDate = new Date(t.dueDate || t.createdAt);
      
      // If no date filter is set, show all (or handle default logic, currently defaults to today)
      if (!startDate || !endDate) return true;

      // Reset times to compare dates only
      const target = new Date(taskDate.getFullYear(), taskDate.getMonth(), taskDate.getDate()).getTime();
      const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime();
      const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()).getTime();
      
      return target >= start && target <= end;
  });

  // Then filter by status if selected
  const filteredTasks = tasksInDateRange.filter(t => {
      if (!selectedFilter) return true;
      return t.status === selectedFilter;
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
            {/* Reduced Title Size */}
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>Dashboard</h1>
            <p style={{ color: 'var(--color-text-light)', fontSize: '0.9rem' }}>
                Tasks from {startDate ? startDate.toLocaleDateString() : '...'} to {endDate ? endDate.toLocaleDateString() : '...'}
            </p>
        </div>
        <DateFilter 
            startDate={startDate} 
            endDate={endDate} 
            onStartDateChange={setStartDate} 
            onEndDateChange={setEndDate} 
        />
      </header>

      <div style={{ padding: '2rem' }}>
          {/* TaskOverview shows stats for the filtered date range and global chart */}
          <TaskOverview 
              onSelectFilter={setSelectedFilter} 
              selectedFilter={selectedFilter}
              tasks={tasksInDateRange} 
              allTasks={tasks}
          />
          
          <div style={{ marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', textTransform: 'capitalize', fontSize: '1.2rem' }}>
                  {selectedFilter ? selectedFilter.replace('_', ' ').toLowerCase() : 'Task List'}
              </h3>
              
              {filteredTasks.length === 0 ? (
                  <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-light)' }}>
                      <p>No tasks found in this period.</p>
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
    </div>
  );
}
