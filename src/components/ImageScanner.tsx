'use client';
import { useState, useRef, useEffect } from 'react';
import styles from './ImageScanner.module.css';
import Tesseract from 'tesseract.js';
import { useAppStore } from '@/lib/store';
import { Task, TaskStatus, TaskType } from '@/types';

interface ImageScannerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ParsedTask {
  originalText: string;
  title: string;
  type: TaskType;
  status: TaskStatus;
  action: 'CREATE' | 'UPDATE' | 'IGNORE';
  existingId?: string;
}

export default function ImageScanner({ isOpen, onClose }: ImageScannerProps) {
  const { tasks, addTask, updateTask } = useAppStore();
  
  const [mode, setMode] = useState<'NONE' | 'UPLOAD' | 'CAMERA'>('NONE');
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [parsedResults, setParsedResults] = useState<ParsedTask[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Cleanup camera on close
  useEffect(() => {
    if (!isOpen) {
        stopCamera();
        setMode('NONE');
        setImage(null);
        setParsedResults([]);
    }
  }, [isOpen]);

  // Initialize camera when mode changes to CAMERA
  useEffect(() => {
    if (mode === 'CAMERA' && videoRef.current) {
        const initCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                }
            } catch (err) {
                console.error("Camera Error:", err);
                alert("Could not access camera. Please allow camera permissions.");
                setMode('NONE'); // Go back if failed
            }
        };
        initCamera();
    }
  }, [mode]);

  const startCamera = () => {
      setMode('CAMERA');
  };

  const stopCamera = () => {
      if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
      }
  };

  const capturePhoto = () => {
      if (videoRef.current) {
          const canvas = document.createElement('canvas');
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
              ctx.drawImage(videoRef.current, 0, 0);
              const dataUrl = canvas.toDataURL('image/jpeg');
              setImage(dataUrl);
              stopCamera();
              setMode('NONE'); // Show preview mode
          }
      }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setMode('NONE');
        setParsedResults([]); 
      };
      reader.readAsDataURL(file);
    }
  };

  const parseLine = (line: string): ParsedTask | null => {
    const trimmed = line.trim();
    if (!trimmed) return null;

    let type: TaskType = 'TASK';
    let status: TaskStatus = 'TODO';
    let title = trimmed;

    // Symbols matching
    if (/^[•\.\-]\s/.test(trimmed) || /^[•\.\-]$/.test(trimmed) || trimmed.startsWith('•') || trimmed.startsWith('.')) {
        type = 'TASK';
        status = 'TODO';
        title = trimmed.replace(/^[•\.\-]\s*/, '');
    } else if (/^[O0o]\s/.test(trimmed) || trimmed.startsWith('O ') || trimmed.startsWith('0 ')) {
        type = 'EVENT';
        status = 'EVENT_PENDING';
        title = trimmed.replace(/^[O0o]\s*/, '');
    } else if (/^[Xx]\s/.test(trimmed) || trimmed.startsWith('X ')) {
        type = 'TASK';
        status = 'COMPLETED';
        title = trimmed.replace(/^[Xx]\s*/, '');
    } else if (/^\/\s/.test(trimmed) || trimmed.startsWith('/ ')) {
        type = 'TASK';
        status = 'IN_PROGRESS';
        title = trimmed.replace(/^\/\s*/, '');
    } else if (/^[⬤●]/.test(trimmed) || trimmed.startsWith('⬤') || trimmed.startsWith('●')) {
        type = 'EVENT';
        status = 'EVENT_COMPLETED';
        title = trimmed.replace(/^[⬤●]\s*/, '');
    } else if (/^Note:/i.test(trimmed)) {
        type = 'NOTE';
        status = 'TODO'; 
        title = trimmed.replace(/^Note:\s*/i, '');
    } else {
        // Fallback: If it looks like a task item (starts with word?), 
        // maybe Tesseract missed the symbol? 
        // Let's be strict to avoid junk
        return null;
    }

    const existing = tasks.find(t => t.title.toLowerCase() === title.toLowerCase());
    
    return {
        originalText: trimmed,
        title,
        type,
        status,
        action: existing ? 'UPDATE' : 'CREATE',
        existingId: existing?.id
    };
  };

  const processImage = async () => {
    if (!image) return;

    setIsProcessing(true);
    setProgress(0);

    try {
      const result = await Tesseract.recognize(
        image,
        'eng',
        {
          logger: m => {
            if (m.status === 'recognizing text') {
              setProgress(Math.round(m.progress * 100));
            }
          }
        }
      );

      const lines = result.data.text.split('\n');
      const results: ParsedTask[] = [];

      lines.forEach(line => {
          const parsed = parseLine(line);
          if (parsed) results.push(parsed);
      });

      setParsedResults(results);

    } catch (err) {
      console.error(err);
      alert('Failed to scan image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImport = () => {
    let createdCount = 0;
    let updatedCount = 0;

    parsedResults.forEach(item => {
        if (item.action === 'CREATE') {
            addTask({
                title: item.title,
                type: item.type,
                status: item.status,
                categoryId: '1', 
                description: 'Imported from scan',
            });
            createdCount++;
        } else if (item.action === 'UPDATE' && item.existingId) {
            const currentTask = tasks.find(t => t.id === item.existingId);
            if (currentTask && currentTask.status !== item.status) {
                updateTask(item.existingId, { status: item.status });
                updatedCount++;
            }
        }
    });

    alert(`Imported successfully!\nCreated: ${createdCount}\nUpdated: ${updatedCount}`);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Scan Tasks</h2>
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>

        <div className={styles.content}>
          {!image && mode !== 'CAMERA' && (
             <div className={styles.options}>
                <div className={styles.optionBtn} onClick={() => fileInputRef.current?.click()}>
                    <span style={{ fontSize: '2rem' }}>📁</span>
                    <span>Upload Image</span>
                     <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageUpload} 
                        accept="image/*" 
                        hidden 
                    />
                </div>
                <div className={styles.optionBtn} onClick={startCamera}>
                    <span style={{ fontSize: '2rem' }}>📷</span>
                    <span>Take Photo</span>
                </div>
             </div>
          )}

          {mode === 'CAMERA' && (
              <div className={styles.preview}>
                  <video ref={videoRef} autoPlay playsInline className={styles.video}></video>
                  <button className={styles.captureBtn} onClick={capturePhoto}></button>
              </div>
          )}

          {image && (
            <>
                <div className={styles.preview}>
                    <img src={image} alt="Captured" />
                </div>
                {isProcessing ? (
                    <div className={styles.loading}>
                        <div className={styles.spinner}></div>
                        <p>Processing... {progress}%</p>
                    </div>
                ) : (
                    <div className={styles.results}>
                        {parsedResults.length > 0 ? (
                            <>
                                <h4>Found {parsedResults.length} items:</h4>
                                {parsedResults.map((item, idx) => (
                                    <div key={idx} className={styles.resultItem}>
                                        <span style={{ fontWeight: 'bold' }}>
                                            {item.type === 'EVENT' ? '📅' : '📝'}
                                        </span>
                                        <span style={{ flex: 1 }}>{item.title}</span>
                                        <span className={item.action === 'CREATE' ? styles.statusNew : styles.statusUpdate}>
                                            {item.action === 'CREATE' ? 'NEW' : 'UPDATE'}
                                        </span>
                                        <span>➜ {item.status.replace('_', ' ')}</span>
                                    </div>
                                ))}
                            </>
                        ) : (
                           parsedResults.length === 0 && !isProcessing && (
                                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                                    <p style={{ color: 'gray' }}>Ready to process.</p>
                                    <button className="btn btn-secondary" onClick={() => { setImage(null); setMode('NONE'); }}>Retake</button>
                                </div>
                           )
                        )}
                    </div>
                )}
            </>
          )}
        </div>

        <div className={styles.footer}>
            {!isProcessing && image && parsedResults.length === 0 && (
                <button className="btn btn-primary" onClick={processImage}>Process Image</button>
            )}
            {!isProcessing && parsedResults.length > 0 && (
                <button className="btn btn-primary" onClick={handleImport}>Import All</button>
            )}
            <button className="btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
