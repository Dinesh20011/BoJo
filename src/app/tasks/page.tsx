'use client';
import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import TaskItem from '@/components/TaskItem';
import TaskModal from '@/components/TaskModal';
import ImageScanner from '@/components/ImageScanner';
import DateFilter from '@/components/DateFilter';

export default function TasksPage() {
  const tasks = useAppStore((state) => state.tasks);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'TODO' | 'COMPLETED'>('ALL');
  
  // Date Filter State
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(new Date());

  const filteredTasks = tasks.filter(t => {
    // 1. Date Filter
    let inDateRange = true;
    if (startDate && endDate) {
        const taskDate = t.dueDate ? new Date(t.dueDate) : new Date(t.createdAt);
        // Normalize to YYYY-MM-DD for comparison
        const d = new Date(taskDate.getFullYear(), taskDate.getMonth(), taskDate.getDate()).getTime();
        const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime();
        const end = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()).getTime();
        inDateRange = d >= start && d <= end;
    }

    if (!inDateRange) return false;

    // 2. Status Filter
    if (filter === 'ALL') return true;
    if (filter === 'TODO') return t.status === 'TODO' || t.status === 'IN_PROGRESS' || t.status === 'EVENT_PENDING';
    if (filter === 'COMPLETED') return t.status === 'COMPLETED' || t.status === 'EVENT_COMPLETED';
    return true;
  });

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>My Tasks</h1>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                    className="btn" 
                    onClick={() => setIsScannerOpen(true)} 
                    title="Scan Image"
                    style={{ 
                        background: 'linear-gradient(135deg, #00ffe1ff 0%, #6ef73cff 100%)', 
                        color: 'white', 
                        boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)' 
                    }}
                >
                    📷 Scan
                </button>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
                + Add New
                </button>
            </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
           <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button 
                    onClick={() => setFilter('ALL')}
                    style={{ opacity: filter === 'ALL' ? 1 : 0.5, fontWeight: 'bold', padding: '0.5rem 1rem', background: 'none', border: 'none', cursor: 'pointer', borderBottom: filter === 'ALL' ? '2px solid var(--color-primary)' : 'none' }}
                >
                    All
                </button>
                <button 
                    onClick={() => setFilter('TODO')}
                    style={{ opacity: filter === 'TODO' ? 1 : 0.5, fontWeight: 'bold', padding: '0.5rem 1rem', background: 'none', border: 'none', cursor: 'pointer', borderBottom: filter === 'TODO' ? '2px solid var(--color-primary)' : 'none' }}
                >
                    Pending
                </button>
                <button 
                    onClick={() => setFilter('COMPLETED')}
                    style={{ opacity: filter === 'COMPLETED' ? 1 : 0.5, fontWeight: 'bold', padding: '0.5rem 1rem', background: 'none', border: 'none', cursor: 'pointer', borderBottom: filter === 'COMPLETED' ? '2px solid var(--color-primary)' : 'none' }}
                >
                    Completed
                </button>
                </div>
           </div>
           
           <DateFilter 
                startDate={startDate} 
                endDate={endDate} 
                onStartDateChange={setStartDate} 
                onEndDateChange={setEndDate} 
            />
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--color-text-light)', marginTop: '4rem' }}>
          <p>No tasks found for this period.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {filteredTasks.map(task => (
            <TaskItem key={task.id} task={task} />
          ))}
        </div>
      )}

      <TaskModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <ImageScanner isOpen={isScannerOpen} onClose={() => setIsScannerOpen(false)} />
    </div>
  );
}
