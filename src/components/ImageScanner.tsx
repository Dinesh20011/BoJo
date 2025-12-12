'use client';
import { useState, useRef, useEffect } from 'react';
import styles from './ImageScanner.module.css';
import { useAppStore } from '@/lib/store';
import { TaskStatus, TaskType } from '@/types';
import { scanImage } from '@/app/actions/scan-image';

interface ImageScannerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ParsedTask {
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
  const [imageFile, setImageFile] = useState<File | null>(null); // Store the actual file object
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedResults, setParsedResults] = useState<ParsedTask[]>([]);
  const [hasScanned, setHasScanned] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Cleanup camera on close
  useEffect(() => {
    if (!isOpen) {
        stopCamera();
        setMode('NONE');
        setImage(null);
        setImageFile(null);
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
              setHasScanned(false);
              
              // Convert DataURL to File object for upload
              fetch(dataUrl)
                  .then(res => res.blob())
                  .then(blob => {
                      const file = new File([blob], "captured-image.jpg", { type: "image/jpeg" });
                      setImageFile(file);
                  });

              stopCamera();
              setMode('NONE'); // Show preview mode
          }
      }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setMode('NONE');
        setParsedResults([]); 
        setHasScanned(false); 
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!imageFile) return;

    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const result = await scanImage(formData);

      if (!result.success || !result.data) {
          throw new Error(result.error || 'Failed to process image');
      }

      const results: ParsedTask[] = result.data.map((item: any) => {
          const existing = tasks.find(t => t.title.toLowerCase() === item.title.toLowerCase());
          return {
              title: item.title,
              type: item.type,
              status: item.status,
              action: existing ? 'UPDATE' : 'CREATE',
              existingId: existing?.id
          };
      });

      setParsedResults(results);

    } catch (err) {
      console.error(err);
      alert('Failed to scan image. Please try again.');
    } finally {
      setIsProcessing(false);
      setHasScanned(true);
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
          <h2 className={styles.title}>Scan Tasks (AI Powered)</h2>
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
                        <p>Processing with AI...</p>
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
                                    {hasScanned ? (
                                        <>
                                            <p style={{ color: '#ef4444', fontWeight: 'bold' }}>No items detected.</p>
                                            <p style={{ fontSize: '0.9rem', color: 'gray' }}>Try a clearer image or better lighting.</p>
                                        </>
                                    ) : (
                                        <p style={{ color: 'gray' }}>Ready to process.</p>
                                    )}
                                    <button className="btn btn-secondary" onClick={() => { setImage(null); setImageFile(null); setMode('NONE'); setHasScanned(false); }}>Retake</button>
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
