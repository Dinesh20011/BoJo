'use client';
import React from 'react';

interface DateFilterProps {
  startDate?: Date | null;
  endDate?: Date | null;
  onStartDateChange?: (date: Date | null) => void;
  onEndDateChange?: (date: Date | null) => void;
}

export default function DateFilter({ startDate, endDate, onStartDateChange, onEndDateChange }: DateFilterProps) {
  // Safe toLocaleDateString for values
  const startString = startDate ? startDate.toLocaleDateString('en-CA') : '';
  const endString = endDate ? endDate.toLocaleDateString('en-CA') : '';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', padding: '0.5rem 1rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      <span style={{ fontSize: '1rem', color: '#666' }}>From:</span>
      <input 
        type="date"
        value={startString}
        onChange={(e) => {
            const val = e.target.value;
            // Append T00:00:00 to ensure local time interpretation
            const date = val ? new Date(val + 'T00:00:00') : null;
            onStartDateChange?.(date);
        }}
        style={{ 
            border: '1px solid #ddd', 
            borderRadius: '4px',
            padding: '4px',
            outline: 'none', 
            fontSize: '0.9rem', 
            fontFamily: 'inherit',
            color: 'var(--color-text-main)',
            cursor: 'pointer'
        }}
      />
      <span style={{ fontSize: '1rem', color: '#666' }}>To:</span>
      <input 
        type="date"
        value={endString}
        onChange={(e) => {
            const val = e.target.value;
            const date = val ? new Date(val + 'T00:00:00') : null;
            onEndDateChange?.(date);
        }}
        style={{ 
            border: '1px solid #ddd', 
            borderRadius: '4px',
            padding: '4px',
            outline: 'none', 
            fontSize: '0.9rem', 
            fontFamily: 'inherit',
            color: 'var(--color-text-main)',
            cursor: 'pointer'
        }}
      />
    </div>
  );
}
