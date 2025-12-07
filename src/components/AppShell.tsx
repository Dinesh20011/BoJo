'use client';
import Sidebar from './Sidebar';

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <main style={{ 
        flex: 1, 
        marginLeft: '260px', // width of sidebar
        padding: '2rem',
        minHeight: '100vh'
      }}>
        {children}
      </main>
    </div>
  );
}
