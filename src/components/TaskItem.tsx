'use client';
import { useState } from 'react';
import { Task, STATUS_SYMBOLS, DEFAULT_CATEGORIES, TaskStatus } from '@/types';
import { useAppStore } from '@/lib/store';
import styles from './TaskItem.module.css';
import TaskModal from './TaskModal';

interface TaskItemProps {
  task: Task;
}

export default function TaskItem({ task }: TaskItemProps) {
  const { toggleTaskStatus, updateTask, deleteTask, categories } = useAppStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  // Find category to get color
  const category = categories.find(c => c.id === task.categoryId) || DEFAULT_CATEGORIES[0];

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm('Are you sure you want to delete this task?')) {
      deleteTask(task.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditModalOpen(true);
  }

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    e.stopPropagation(); 
    updateTask(task.id, { status: e.target.value as TaskStatus });
  }

  const getStatusColor = () => {
    switch(task.status) {
      case 'TODO': return 'var(--color-text-light)';
      case 'IN_PROGRESS': return 'var(--color-orange)';
      case 'COMPLETED': return 'var(--color-sky-blue)';
      case 'EVENT_PENDING': return 'var(--color-yellow)';
      case 'EVENT_COMPLETED': return 'var(--color-lavender-dark)';
      default: return 'var(--color-text-dark)';
    }
  };

  const getStatusBgColor = () => {
     switch(task.status) {
      case 'TODO': return '#f0f0f0';
      case 'IN_PROGRESS': return '#FFF4E5'; // Light Orange
      case 'COMPLETED': return '#E6F6FF'; // Light Sky Be
      case 'EVENT_PENDING': return '#FFFBE6'; // Light Yellow
      case 'EVENT_COMPLETED': return '#F3F0FF'; // Light Lavender
      default: return '#f0f0f0';
    }
  };
  
  const getStatusTextColor = () => {
    switch(task.status) {
       case 'TODO': return '#666';
       case 'IN_PROGRESS': return '#D97706';
       case 'COMPLETED': return '#0284C7';
       case 'EVENT_PENDING': return '#D97706'; // Darker yellow/orange for text
       case 'EVENT_COMPLETED': return '#7C3AED';
       default: return '#333';
    }
  };

  return (
    <>
      <div className={styles.item} style={{ borderLeftColor: category.color }}>
        <button 
          className={styles.symbolButton} 
          onClick={() => toggleTaskStatus(task.id)}
          style={{ color: getStatusColor() }}
          title="Click to cycle status"
        >
          {STATUS_SYMBOLS[task.status]}
        </button>

        <div className={styles.content}>
          <div className={styles.title} style={{ 
            textDecoration: task.status === 'COMPLETED' || task.status === 'EVENT_COMPLETED' ? 'line-through' : 'none',
            opacity: task.status === 'COMPLETED' || task.status === 'EVENT_COMPLETED' ? 0.7 : 1
          }}>
            {task.title}
          </div>
          {task.description && <div className={styles.description}>{task.description}</div>}
          
          <div className={styles.meta}>
            <span className={styles.category} style={{ backgroundColor: category.color + '40' }}>
              {category.name}
            </span>
            {task.dueDate && <span>📅 {new Date(task.dueDate).toLocaleDateString()} 
               {task.dueDate.includes('T') && task.dueDate.split('T')[1].substring(0,5) !== '00:00' ? 
                 ` ${new Date(task.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
            </span>}
          </div>
        </div>

        {/* Status Dropdown - Always Visible */}
        <div className={styles.statusWrapper} style={{ color: getStatusTextColor() }}>
          <select 
            className={styles.statusSelect} 
            value={task.status} 
            onChange={handleStatusChange}
            onClick={(e) => e.stopPropagation()}
            style={{ 
              backgroundColor: getStatusBgColor(),
              color: 'currentColor'
            }}
          >
            {task.type === 'TASK' ? (
              <>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </>
            ) : (
              // Event Options
              <>
                <option value="EVENT_PENDING">Pending</option>
                <option value="EVENT_COMPLETED">Completed</option>
              </>
            )}
           </select>
        </div>

        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={handleEdit} title="Edit Task">✏️</button>
          <button className={styles.actionBtn} onClick={handleDelete} title="Delete">🗑️</button>
        </div>
      </div>

      {isEditModalOpen && (
        <TaskModal 
          isOpen={isEditModalOpen} 
          onClose={() => setIsEditModalOpen(false)} 
          taskToEdit={task} 
        />
      )}
    </>
  );
}
