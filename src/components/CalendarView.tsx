'use client';
import { useState } from 'react';
import styles from './CalendarView.module.css';
import { useAppStore } from '@/lib/store';
import { Task } from '@/types';

interface CalendarViewProps {
    selectedDate?: Date | null;
    onDateSelect?: (date: Date) => void;
}

export default function CalendarView({ selectedDate, onDateSelect }: CalendarViewProps) {
  const tasks = useAppStore((state) => state.tasks);
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Calculate days in month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(null); // Padding
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }

  const getTasksForDate = (date: Date) => {
    if (!date) return [];
    // Use local date string comparison
    const dateStr = date.toLocaleDateString('en-CA');
    
    return tasks.filter(t => {
        // 1. Check Due Date
        if (t.dueDate === dateStr) return true;
        // 2. Check Created Date (if due date missing or as alternative)
        if (t.createdAt) {
             const createdDateStr = new Date(t.createdAt).toLocaleDateString('en-CA');
             if (createdDateStr === dateStr) return true;
        }
        return false;
    });
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };
  
  const todayStr = new Date().toLocaleDateString('en-CA');

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
        <div className={styles.controls}>
          <button className="btn" onClick={handlePrevMonth}>&lt;</button>
          <button className="btn" onClick={handleNextMonth}>&gt;</button>
        </div>
      </div>

      <div className={styles.grid}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className={styles.dayName}>{d}</div>
        ))}

        {days.map((date, index) => {
          if (!date) return <div key={`empty-${index}`} />;
          
          const dateStr = date.toLocaleDateString('en-CA');
          const isToday = dateStr === todayStr;
          const isSelected = selectedDate && dateStr === selectedDate.toLocaleDateString('en-CA');
          const dayTasks = getTasksForDate(date);
          
          return (
            <div 
              key={dateStr} 
              className={`${styles.dayCell} ${isToday ? styles.today : ''}`}
              title={`${dayTasks.length} items`}
              style={{
                border: isSelected ? '2px solid var(--color-primary)' : '1px solid transparent',
                backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.1)' : undefined,
                cursor: 'pointer'
              }}
              onClick={() => onDateSelect?.(date)}
            >
              <span>{date.getDate()}</span>
              
              <div className={styles.dots}>
                {dayTasks.map(t => (
                  <div 
                    key={t.id} 
                    className={styles.dot} 
                    style={{ 
                      backgroundColor: t.status === 'COMPLETED' ? 'var(--color-sky-blue)' : 
                                       t.status === 'EVENT_COMPLETED' ? 'var(--color-lavender-dark)' :
                                       t.status === 'EVENT_PENDING' ? 'var(--color-yellow)' : 'var(--color-orange)'
                    }} 
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
