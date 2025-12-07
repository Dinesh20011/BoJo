'use client';
import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import TaskItem from '@/components/TaskItem';
import TaskModal from '@/components/TaskModal';
import ImageScanner from '@/components/ImageScanner';

export default function TasksPage() {
  const tasks = useAppStore((state) => state.tasks);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'TODO' | 'COMPLETED'>('ALL');

  const filteredTasks = tasks.filter(t => {
    if (filter === 'ALL') return true;
    if (filter === 'TODO') return t.status === 'TODO' || t.status === 'IN_PROGRESS' || t.status === 'EVENT_PENDING';
    if (filter === 'COMPLETED') return t.status === 'COMPLETED' || t.status === 'EVENT_COMPLETED';
    return true;
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
           <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>My Tasks</h1>
           <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                onClick={() => setFilter('ALL')}
                style={{ opacity: filter === 'ALL' ? 1 : 0.5, fontWeight: 'bold' }}
              >
                All
              </button>
              <button 
                onClick={() => setFilter('TODO')}
                style={{ opacity: filter === 'TODO' ? 1 : 0.5, fontWeight: 'bold' }}
              >
                Pending
              </button>
              <button 
                onClick={() => setFilter('COMPLETED')}
                style={{ opacity: filter === 'COMPLETED' ? 1 : 0.5, fontWeight: 'bold' }}
              >
                Completed
              </button>
           </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn" onClick={() => setIsScannerOpen(true)} title="Scan Image">
                📷 Scan
            </button>
            <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
            + Add New
            </button>
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--color-text-light)', marginTop: '4rem' }}>
          <p>No tasks found. Create one to get started!</p>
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
