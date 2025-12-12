export type TaskType = 'TASK' | 'EVENT' | 'NOTE' | 'JOURNAL';

export type TaskStatus = 
  | 'TODO'             // •
  | 'EVENT_PENDING'    // O
  | 'COMPLETED'        // X
  | 'IN_PROGRESS'      // /
  | 'EVENT_COMPLETED'; // ⬤

export interface Category {
  id: string;
  name: string;
  color: string; // Hex code
  isSystem?: boolean; // If true, cannot be deleted (e.g., 'General')
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  type: TaskType;
  status: TaskStatus;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
  dueDate?: string; // ISO Date string
  categoryId: string;
  createdAt: string;
  tags?: string[];
  recurrence?: 'NONE' | 'DAILY' | 'WEEKLY';
  mood?: string;   // For Journal/Notes
  content?: string; // For Notes/Journal long text
  relatedTaskIds?: string[]; // For BuJo threading/migration links
  updatedAt?: string; // ISO Date string
}

export const STATUS_SYMBOLS: Record<TaskStatus, string> = {
  'TODO': '•',
  'EVENT_PENDING': 'O',
  'COMPLETED': 'X',
  'IN_PROGRESS': '/',
  'EVENT_COMPLETED': '⬤',
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Personal', color: '#FFD646', isSystem: true }, // Yellow
  { id: '2', name: 'Work', color: '#4DB7FE', isSystem: true },     // Sky Blue
  { id: '3', name: 'Health', color: '#E6E6FA', isSystem: true },   // Lavender
  { id: '4', name: 'Urgent', color: '#FF8C42', isSystem: true },   // Orange
];
