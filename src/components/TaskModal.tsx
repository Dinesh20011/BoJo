'use client';
import { useState, useEffect } from 'react';
import styles from './TaskModal.module.css';
import { useAppStore } from '@/lib/store';
import { DEFAULT_CATEGORIES, Task, TaskStatus } from '@/types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit?: Task; // Optional prop for editing
}

export default function TaskModal({ isOpen, onClose, taskToEdit }: TaskModalProps) {
  const { addTask, updateTask, categories, tasks } = useAppStore();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'TASK' | 'EVENT'>('TASK');
  const [status, setStatus] = useState<TaskStatus>('TODO'); 
  const [categoryId, setCategoryId] = useState(DEFAULT_CATEGORIES[0].id);
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [recurrence, setRecurrence] = useState<'NONE' | 'DAILY' | 'WEEKLY'>('NONE');
  const [relatedTaskIds, setRelatedTaskIds] = useState<string[]>([]);
  
  // Tasks available to link (exclude current self)
  const availableTasks = tasks.filter(t => !taskToEdit || t.id !== taskToEdit.id);

  // Initializing state when modal opens or taskToEdit changes
  useEffect(() => {
    if (isOpen) {
      if (taskToEdit) {
        setTitle(taskToEdit.title);
        setDescription(taskToEdit.description || '');
        setType(taskToEdit.type as 'TASK' | 'EVENT');
        setStatus(taskToEdit.status);
        setCategoryId(taskToEdit.categoryId);
        setRecurrence(taskToEdit.recurrence || 'NONE');
        setRelatedTaskIds(taskToEdit.relatedTaskIds || []);

        if (taskToEdit.dueDate) {
           const dateObj = new Date(taskToEdit.dueDate);
           setDueDate(dateObj.toISOString().split('T')[0]);
           if (taskToEdit.dueDate.includes('T') && taskToEdit.dueDate.length > 10) {
              setDueTime(dateObj.toTimeString().slice(0, 5)); // HH:MM
           } else {
             setDueTime('');
           }
        } else {
          setDueDate('');
          setDueTime('');
        }

      } else {
        // New Task Defaults
        setTitle('');
        setDescription('');
        setType('TASK');
        setStatus('TODO');
        setCategoryId(categories.length > 0 ? categories[0].id : DEFAULT_CATEGORIES[0].id);
        const today = new Date().toISOString().split('T')[0];
        setDueDate(today); 
        setDueTime('');
        setRecurrence('NONE');
        setRelatedTaskIds([]);
      }
    }
  }, [isOpen, taskToEdit, categories]);

  useEffect(() => {
     if (type === 'EVENT' && (status === 'TODO' || status === 'IN_PROGRESS' || status === 'COMPLETED')) {
         setStatus('EVENT_PENDING');
     } else if (type === 'TASK' && (status === 'EVENT_PENDING' || status === 'EVENT_COMPLETED')) {
         setStatus('TODO');
     }
  }, [type]); 

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Combine date and time
    let finalISOString = undefined;
    if (dueDate) {
        if (dueTime) {
            finalISOString = new Date(`${dueDate}T${dueTime}`).toISOString();
        } else {
            finalISOString = new Date(dueDate).toISOString(); 
        }
    }

    const taskData = {
        title,
        description,
        type,
        status, 
        categoryId,
        dueDate: finalISOString,
        recurrence,
        relatedTaskIds,
    };

    if (taskToEdit) {
      updateTask(taskToEdit.id, taskData);
    } else {
      addTask(taskData);
    }
    
    onClose();
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>{taskToEdit ? 'Edit' : 'Create New'} {type === 'TASK' ? 'Task' : 'Event'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Type</label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <label>
                <input 
                  type="radio" 
                  name="type" 
                  checked={type === 'TASK'} 
                  onChange={() => setType('TASK')} 
                  disabled={!!taskToEdit} 
                /> Task
              </label>
              <label>
                <input 
                  type="radio" 
                  name="type" 
                  checked={type === 'EVENT'} 
                  onChange={() => setType('EVENT')}
                  disabled={!!taskToEdit}
                /> Event
              </label>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Title</label>
            <input 
              className={styles.input} 
              autoFocus
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="What needs to be done?"
              required 
            />
          </div>

          <div className={styles.formGroup}>
             <label className={styles.label}>Status</label>
             <select className={styles.select} value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
                {type === 'TASK' ? (
                  <>
                    <option value="TODO">To Do (•)</option>
                    <option value="IN_PROGRESS">In Progress (/)</option>
                    <option value="COMPLETED">Completed (X)</option>
                  </>
                ) : (
                  <>
                    <option value="EVENT_PENDING">Pending (O)</option>
                    <option value="EVENT_COMPLETED">Completed (⬤)</option>
                  </>
                )}
             </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Description</label>
            <textarea 
              className={styles.textarea} 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="Add details..."
              rows={3} 
            />
          </div>

          <div className={styles.formGroup}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className={styles.label}>Category</label>
                <select className={styles.select} value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={styles.label}>Due Date & Time</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input 
                      type="date" 
                      className={styles.input} 
                      value={dueDate} 
                      onChange={e => setDueDate(e.target.value)} 
                    />
                    <input 
                      type="time" 
                      className={styles.input} 
                      value={dueTime} 
                      onChange={e => setDueTime(e.target.value)} 
                    />
                </div>
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
             <label className={styles.label}>Recurrence</label>
             <select className={styles.select} value={recurrence} onChange={(e) => setRecurrence(e.target.value as any)}>
                 <option value="NONE">Don't repeat (One-time)</option>
                 <option value="DAILY">Daily (Update Calendar)</option>
                 <option value="WEEKLY">Weekly</option>
             </select>
          </div>

          <div className={styles.formGroup}>
             <label className={styles.label}>Link to Task (Threading)</label>
             <select 
                className={styles.select} 
                onChange={(e) => {
                    if (e.target.value && !relatedTaskIds.includes(e.target.value)) {
                        setRelatedTaskIds([...relatedTaskIds, e.target.value]);
                    }
                }}
                value=""
             >
                 <option value="">Select a task to link...</option>
                 {availableTasks.map(t => (
                     <option key={t.id} value={t.id} disabled={relatedTaskIds.includes(t.id)}>
                         {t.status === 'COMPLETED' ? '✓ ' : ''}{t.title}
                     </option>
                 ))}
             </select>
             
             {relatedTaskIds.length > 0 && (
                 <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                     {relatedTaskIds.map(id => {
                         const task = availableTasks.find(t => t.id === id);
                         if (!task) return null;
                         return (
                             <span key={id} style={{ 
                                 background: 'var(--color-lavender)', 
                                 padding: '0.25rem 0.5rem', 
                                 borderRadius: '12px', 
                                 fontSize: '0.85rem',
                                 display: 'flex',
                                 alignItems: 'center',
                                 gap: '0.25rem'
                             }}>
                                 🔗 {task.title}
                                 <button 
                                    type="button"
                                    onClick={() => setRelatedTaskIds(relatedTaskIds.filter(tid => tid !== id))}
                                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#666', fontWeight: 'bold' }}
                                 >
                                    &times;
                                 </button>
                             </span>
                         );
                     })}
                 </div>
             )}
          </div>

          <div className={styles.footer}>
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{taskToEdit ? 'Save Changes' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
