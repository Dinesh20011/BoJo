import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Task, Category, DEFAULT_CATEGORIES, TaskStatus } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface AppState {
  tasks: Task[];
  categories: Category[];
  userName: string;
  
  // Actions
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  
  addCategory: (category: Omit<Category, 'id'>) => void;
  deleteCategory: (id: string) => void;
  
  setUserName: (name: string) => void;
}

// Helper to cycle statuses
const getNextStatus = (current: TaskStatus, type: 'TASK' | 'EVENT' | 'NOTE' | 'JOURNAL'): TaskStatus => {
  if (type === 'EVENT') {
    return current === 'EVENT_PENDING' ? 'EVENT_COMPLETED' : 'EVENT_PENDING';
  }
  if (type === 'TASK') {
     // Cycle: TODO -> IN_PROGRESS -> COMPLETED -> TODO
     if (current === 'TODO') return 'IN_PROGRESS';
     if (current === 'IN_PROGRESS') return 'COMPLETED';
     if (current === 'COMPLETED') return 'TODO';
     return 'TODO';
  }
  return current;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      tasks: [],
      categories: DEFAULT_CATEGORIES,
      userName: 'User',

      addTask: (taskData) => set((state) => ({
        tasks: [
          ...state.tasks,
          {
            ...taskData,
            id: crypto.randomUUID(), // Using native crypto.randomUUID for simplicity in browser/node environments
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }
        ]
      })),

      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t))
      })),

      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id)
      })),

      toggleTaskStatus: (id) => set((state) => {
        const task = state.tasks.find(t => t.id === id);
        if (!task) return {};

        const newStatus = getNextStatus(task.status, task.type);
        const tasks = state.tasks.map(t => t.id === id ? { ...t, status: newStatus } : t);

        // Recurrence Logic
        if ((newStatus === 'COMPLETED' || newStatus === 'EVENT_COMPLETED') && task.recurrence && task.recurrence !== 'NONE') {
            const nextDate = new Date(task.dueDate || new Date());
            if (task.recurrence === 'DAILY') {
                nextDate.setDate(nextDate.getDate() + 1);
            } else if (task.recurrence === 'WEEKLY') {
                nextDate.setDate(nextDate.getDate() + 7);
            }
            
            const nextTask: Task = {
                ...task,
                id: crypto.randomUUID(),
                status: task.type === 'EVENT' ? 'EVENT_PENDING' : 'TODO',
                dueDate: nextDate.toISOString(),
                createdAt: new Date().toISOString()
            };
            
            // Should we add it immediately? Yes.
            return { tasks: [...tasks, nextTask] };
        }
        
        return { tasks };
      }),

      addCategory: (category) => set((state) => ({
        categories: [...state.categories, { ...category, id: crypto.randomUUID() }]
      })),

      deleteCategory: (id) => set((state) => ({
        categories: state.categories.filter((c) => c.id !== id || c.isSystem)
      })),
      
      setUserName: (name) => set({ userName: name }),
    }),
    {
      name: 'taskflow-storage', // unique name
    }
  )
);
