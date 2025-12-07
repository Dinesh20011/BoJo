'use client';
import { useAppStore } from '@/lib/store';
import { STATUS_SYMBOLS, TaskStatus } from '@/types';
import styles from './TaskOverview.module.css';
// We will create the CSS module next

interface TaskOverviewProps {
  onSelectFilter?: (status: TaskStatus | 'ALL_EVENTS' | null) => void;
  selectedFilter: TaskStatus | 'ALL_EVENTS' | null;
}

export default function TaskOverview({ onSelectFilter, selectedFilter }: TaskOverviewProps) {
  const tasks = useAppStore((state) => state.tasks);

  const getCount = (status: TaskStatus) => tasks.filter(t => t.status === status).length;
  // For 'EVENTS', we might want to group EVENT_PENDING and EVENT_COMPLETED or just show pending
  const eventCount = tasks.filter(t => t.type === 'EVENT').length;

  const stats = [
    { label: 'To Do', count: getCount('TODO'), symbol: STATUS_SYMBOLS['TODO'], color: 'var(--color-yellow)', filter: 'TODO' },
    { label: 'In Progress', count: getCount('IN_PROGRESS'), symbol: STATUS_SYMBOLS['IN_PROGRESS'], color: 'var(--color-orange)', filter: 'IN_PROGRESS' },
    { label: 'Completed', count: getCount('COMPLETED'), symbol: STATUS_SYMBOLS['COMPLETED'], color: 'var(--color-sky-blue)', filter: 'COMPLETED' },
    { label: 'Events Pending', count: getCount('EVENT_PENDING'), symbol: STATUS_SYMBOLS['EVENT_PENDING'], color: 'var(--color-lavender)', filter: 'EVENT_PENDING' },
    { label: 'Events Done', count: getCount('EVENT_COMPLETED'), symbol: STATUS_SYMBOLS['EVENT_COMPLETED'], color: 'var(--color-lavender-dark)', filter: 'EVENT_COMPLETED' },
  ];

  return (
    <div className={styles.grid}>
      {stats.map((stat) => (
        <div 
            key={stat.label} 
            className={styles.card} 
            style={{ 
                borderTop: `4px solid ${stat.color}`,
                cursor: 'pointer',
                transform: selectedFilter === stat.filter ? 'translateY(-4px)' : 'none',
                boxShadow: selectedFilter === stat.filter ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                border: selectedFilter === stat.filter ? `2px solid ${stat.color}` : 'none', 
                borderTopWidth: '4px'
            }}
            onClick={() => onSelectFilter?.(stat.filter as TaskStatus)}
        >
          <div className={styles.header}>
            <span className={styles.label}>{stat.label}</span>
            <span className={styles.symbol} style={{ color: stat.color }}>{stat.symbol}</span>
          </div>
          <div className={styles.count}>{stat.count}</div>
        </div>
      ))}
    </div>
  );
}
