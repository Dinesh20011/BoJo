'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Sidebar.module.css';
import { useAppStore } from '@/lib/store';

export default function Sidebar() {
  const pathname = usePathname();
  const userName = useAppStore((state) => state.userName);

  const navItems = [
    { label: 'Dashboard', href: '/', icon: '📊' },
    { label: 'My Tasks', href: '/tasks', icon: '📝' },
    { label: 'Calendar', href: '/calendar', icon: '📅' },
    { label: 'Notes & Journal', href: '/notes', icon: '📓' },
    // { label: 'Settings', href: '/settings', icon: '⚙️' },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <img src="/logo_large.png" alt="BoJo FocusTrack" className={styles.logoImage} />
      </div>
      
      <nav className={styles.nav}>
        {navItems.map((item) => (
          <Link 
            key={item.href} 
            href={item.href}
            className={`${styles.navItem} ${pathname === item.href ? styles.navItemActive : ''}`}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className={styles.userSection}>
        <div className={styles.avatar}>{userName.charAt(0)}</div>
        <div>
          <div style={{ fontWeight: 600 }}>{userName}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--color-text-light)' }}>Free Plan</div>
        </div>
      </div>
    </aside>
  );
}
