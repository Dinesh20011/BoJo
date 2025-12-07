'use client';
import { useState } from 'react';
import { useAppStore } from '@/lib/store';
// Reusing/Abusing generic TaskItem styling or create simple one? 
// Let's make a simple Journal entry list here for now.
import styles from '@/components/TaskItem.module.css'; // Reusing for consistency
import { STATUS_SYMBOLS } from '@/types';

export default function NotesPage() {
  const { tasks, addTask } = useAppStore();
  const notes = tasks.filter(t => t.type === 'NOTE' || t.type === 'JOURNAL');

  const [content, setContent] = useState('');
  const [mood, setMood] = useState('😐');
  
  const MOODS = ['😊', '😂', '😐', '😢', '😡', '😴', '🤩', '🤔'];

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    addTask({
      title: content.slice(0, 30) + (content.length > 30 ? '...' : ''), // Title is preview
      content: content,
      type: 'JOURNAL',
      status: 'TODO', // Notes doesn't really use status, but TS requires it
      categoryId: '1', // Default category
      mood: mood,
    });
    
    setContent('');
  };

  return (
    <div>
      <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '2rem' }}>Journal & Notes</h1>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>How are you feeling today?</h3>
        <form onSubmit={handleAddNote}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            {MOODS.map(m => (
              <button 
                key={m} 
                type="button" 
                onClick={() => setMood(m)}
                style={{ 
                  fontSize: '2rem', 
                  padding: '0.5rem', 
                  border: mood === m ? '2px solid var(--color-sky-blue)' : '2px solid transparent',
                  borderRadius: '50%',
                  background: 'none',
                  cursor: 'pointer'
                }}
              >
                {m}
              </button>
            ))}
          </div>
          
          <textarea 
            style={{ 
              width: '100%', 
              padding: '1rem', 
              borderRadius: 'var(--radius-sm)', 
              borderColor: '#ddd', 
              minHeight: '100px',
              fontFamily: 'inherit',
              marginBottom: '1rem'
            }}
            placeholder="Write your thoughts..."
            value={content}
            onChange={e => setContent(e.target.value)}
          />
          
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
             <button type="submit" className="btn btn-primary">Save Entry</button>
          </div>
        </form>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {notes.length === 0 ? <p style={{ color: 'var(--color-text-light)' }}>No journal entries yet.</p> : (
            notes.map(note => (
                <div key={note.id} className="card" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>{note.mood}</span>
                        <span style={{ color: 'var(--color-text-light)', fontSize: '0.8rem' }}>
                            {new Date(note.createdAt!).toLocaleDateString()} {new Date(note.createdAt!).toLocaleTimeString()}
                        </span>
                    </div>
                    <p style={{ whiteSpace: 'pre-wrap' }}>{note.content || note.title}</p>
                </div>
            ))
        )}
      </div>
    </div>
  );
}
