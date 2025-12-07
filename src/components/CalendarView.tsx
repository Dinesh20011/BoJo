'use client';
import { useState } from 'react';
import styles from './CalendarView.module.css';
import { useAppStore } from '@/lib/store';
import { Task } from '@/types';

export default function CalendarView() {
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
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter(t => t.dueDate === dateStr);
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };
  
  const todayStr = new Date().toISOString().split('T')[0];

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
          
          const dateStr = date.toISOString().split('T')[0];
          const isToday = dateStr === todayStr;
          const dayTasks = getTasksForDate(date);
          
          return (
            <div 
              key={dateStr} 
              className={`${styles.dayCell} ${isToday ? styles.today : ''}`}
              title={`${dayTasks.length} items`}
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
