'use client';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Task } from '@/types';

interface TaskStatusChartProps {
  tasks: Task[];
}

export default function TaskStatusChart({ tasks }: TaskStatusChartProps) {
  const data = [
    { name: 'To Do', value: tasks.filter(t => t.status === 'TODO').length, color: '#FFD646' }, // Yellow
    { name: 'In Progress', value: tasks.filter(t => t.status === 'IN_PROGRESS').length, color: '#4DB7FE' }, // Blue
    { name: 'Completed', value: tasks.filter(t => t.status === 'COMPLETED').length, color: '#10B981' }, // Green
    { name: 'Events', value: tasks.filter(t => t.status === 'EVENT_PENDING' || t.status === 'EVENT_COMPLETED').length, color: '#8884d8' } // Purple
  ].filter(item => item.value > 0);

  if (tasks.length === 0) {
      return (
          <div style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', borderRadius: '12px' }}>
              <p style={{ color: '#aaa' }}>No tasks to visualize</p>
          </div>
      );
  }

  return (
    <div style={{ width: '100%', height: '160px', display: 'flex', flexDirection: 'column' }}>
      <h3 style={{ marginBottom: '0.25rem', fontSize: '0.8rem', textAlign: 'center', color: '#666', fontWeight: 600 }}>Global Status</h3>
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
            <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={55}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', fontSize: '0.8rem' }}
          />
        </PieChart>
      </ResponsiveContainer>
      </div>
    </div>
  );
}
