import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Film, 
  Image as ImageIcon, 
  X, 
  CheckCircle2, 
  Link as LinkIcon, 
  Play, 
  AlertCircle,
  HardDrive
} from 'lucide-react';

interface MediaFileUploaderProps {
  id?: string;
  label: string;
  labelEn?: string;
  type: 'image' | 'video';
  value: string;
  onChange: (value: string, fileInfo?: { name: string; size: string }) => void;
  required?: boolean;
  placeholder?: string;
  aspectRatio?: 'poster' | 'banner' | 'video';
  helperText?: string;
}

export const MediaFileUploader: React.FC<MediaFileUploaderProps> = ({
  id,
  label,
  labelEn,
  type,
  value,
  onChange,
  required = false,
  placeholder,
  aspectRatio = 'poster',
  helperText
}) => {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFile = (file: File) => {
    setError(null);
    if (!file) return;

    if (type === 'image' && !file.type.startsWith('image/')) {
      setError('សូមជ្រើសរើសឯកសាររូបភាព (.jpg, .png, .webp)');
      return;
    }

    if (type === 'video' && !file.type.startsWith('video/') && !file.name.endsWith('.m3u8') && !file.name.endsWith('.mp4') && !file.name.endsWith('.mkv')) {
      setError('សូមជ្រើសរើសឯកសារវីដេអូ (.mp4, .mkv, .webm, .m3u8)');
      return;
    }

    const sizeStr = formatFileSize(file.size);
    setFileName(file.name);
    setFileSize(sizeStr);

    if (type === 'image') {
      // Use FileReader to create Base64 string for images so it persists reliably
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onChange(result, { name: file.name, size: sizeStr });
      };
      reader.readAsDataURL(file);
    } else {
      // For large video files, create high-performance Object URL
      const objectUrl = URL.createObjectURL(file);
      onChange(objectUrl, { name: file.name, size: sizeStr });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setFileName('');
    setFileSize('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5" id={id || `uploader-${label.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-gray-200 flex items-center gap-1.5">
          {type === 'image' ? <ImageIcon className="w-3.5 h-3.5 text-blue-400" /> : <Film className="w-3.5 h-3.5 text-red-400" />}
          <span>{label}</span>
          {labelEn && <span className="text-gray-400 font-normal">({labelEn})</span>}
          {required && <span className="text-red-500">*</span>}
        </label>

        {/* Upload Mode Selector */}
        <div className="flex items-center space-x-1 bg-black/40 p-0.5 rounded-lg border border-white/10 text-[10px]">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-0.5 rounded-md font-medium transition-all cursor-pointer ${
              mode === 'upload'
                ? 'bg-[#E50914] text-white shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1">
              <Upload className="w-3 h-3" />
              <span>កុំព្យូទ័រ (PC)</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2 py-0.5 rounded-md font-medium transition-all cursor-pointer ${
              mode === 'url'
                ? 'bg-[#E50914] text-white shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-1">
              <LinkIcon className="w-3 h-3" />
              <span>URL</span>
            </span>
          </button>
        </div>
      </div>

      {/* Mode 1: Upload from Local Computer */}
      {mode === 'upload' ? (
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={type === 'image' ? 'image/jpeg,image/png,image/webp,image/gif' : 'video/mp4,video/webm,video/ogg,video/x-matroska,.m3u8,.mp4,.mkv'}
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFile(e.target.files[0]);
              }
            }}
          />

          {!value ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                isDragging
                  ? 'border-red-500 bg-red-500/10 scale-[1.01]'
                  : 'border-white/15 bg-black/30 hover:border-white/30 hover:bg-black/50'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-300">
                <Upload className="w-5 h-5 text-red-400" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-white">
                  ចុចដើម្បីជ្រើសរើសឯកសារពីកុំព្យូទ័រ (Click to Upload)
                </p>
                <p className="text-[10px] text-gray-400">
                  {type === 'image'
                    ? 'គាំទ្រឯកសាររូបភាព: JPG, PNG, WEBP (អូសទម្លាក់ទីនេះ)'
                    : 'គាំទ្រឯកសារវីដេអូ: MP4, MKV, WEBM, HLS (អូសទម្លាក់ទីនេះ)'}
                </p>
              </div>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-white/10 text-gray-300 font-mono">
                Browse Files
              </span>
            </div>
          ) : (
            <div className="relative rounded-xl border border-white/15 bg-black/50 p-2.5 flex items-center gap-3">
              {/* Image Preview */}
              {type === 'image' && (
                <div className={`overflow-hidden rounded-lg bg-black flex-shrink-0 border border-white/10 ${
                  aspectRatio === 'poster' ? 'w-12 h-16' : 'w-24 h-14'
                }`}>
                  <img
                    src={value}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              {/* Video Preview */}
              {type === 'video' && (
                <div className="w-24 h-16 rounded-lg bg-black/90 overflow-hidden flex-shrink-0 border border-white/10 relative group">
                  <video
                    src={value}
                    className="w-full h-full object-cover"
                    controls={false}
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Play className="w-5 h-5 text-white" />
                  </div>
                </div>
              )}

              {/* File Info */}
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-white truncate">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span className="truncate">{fileName || (value.startsWith('data:') ? 'Uploaded Image' : value.startsWith('blob:') ? 'Uploaded Video File' : value)}</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-gray-400">
                  {fileSize && (
                    <span className="flex items-center gap-1 text-red-400 font-mono font-bold">
                      <HardDrive className="w-3 h-3" />
                      {fileSize}
                    </span>
                  )}
                  <span>បានផ្ទុកឡើងរួចរាល់ (Ready)</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2 py-1 rounded-md text-[10px] font-semibold bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  ប្តូរ
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="p-1 rounded-md text-gray-400 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  title="Remove"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Mode 2: Direct URL Input */
        <div className="space-y-1">
          <div className="relative">
            <input
              type={type === 'image' ? 'url' : 'text'}
              required={required}
              placeholder={placeholder || (type === 'image' ? 'https://.../poster.jpg' : 'https://.../stream.m3u8 ឬ .mp4')}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors font-mono"
            />
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="absolute right-2.5 top-2.5 text-gray-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {value && type === 'image' && (
            <div className="mt-1 flex items-center gap-2">
              <img src={value} alt="Preview" className="w-8 h-10 object-cover rounded border border-white/10" referrerPolicy="no-referrer" />
              <span className="text-[10px] text-gray-400 truncate font-mono">{value}</span>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-[10px] text-red-400 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          <span>{error}</span>
        </p>
      )}

      {helperText && !error && (
        <p className="text-[10px] text-gray-500">{helperText}</p>
      )}
    </div>
  );
};
