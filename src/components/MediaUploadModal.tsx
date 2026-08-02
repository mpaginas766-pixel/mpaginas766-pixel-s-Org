import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface MediaUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MediaUploadModal: React.FC<MediaUploadModalProps> = ({ isOpen, onClose }) => {
  const { addModelMultimedia, updateUserAvatar } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'photo' | 'video'>('photo');
  const [title, setTitle] = useState('');
  const [isExclusive, setIsExclusive] = useState(false);
  const [priceCoins, setPriceCoins] = useState(50);
  const [setAsProfileAvatar, setSetAsProfileAvatar] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVid = file.type.startsWith('video');
    setFileType(isVid ? 'video' : 'photo');

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setPreviewUrl(event.target.result as string);
        if (!title) {
          const fileNameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
          setTitle(fileNameWithoutExt);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      alert('Por favor selecciona una foto o video de tu galería.');
      return;
    }

    setIsUploading(true);

    setTimeout(() => {
      addModelMultimedia({
        type: fileType,
        url: previewUrl,
        title: title || (fileType === 'photo' ? 'Foto de Galería' : 'Video de Galería'),
        isExclusive: isExclusive,
        priceCoins: isExclusive ? priceCoins : 0
      });

      if (setAsProfileAvatar) {
        updateUserAvatar(previewUrl);
      }

      setIsUploading(false);
      alert('¡Contenido cargado exitosamente a tu galería!');
      onClose();
      setPreviewUrl(null);
      setTitle('');
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg glass-panel rounded-3xl p-6 border border-white/10 space-y-5 bg-[#131314] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ff4a8d]">photo_library</span>
            <h3 className="font-['Sora'] font-bold text-lg text-white">Subir Foto o Video de Galería</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Hidden HTML File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*,video/*"
            className="hidden"
          />

          {/* Device Gallery Dropzone / File Selector */}
          {!previewUrl ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#ff4a8d]/40 hover:border-[#ff4a8d] bg-white/5 hover:bg-white/10 rounded-2xl p-8 text-center cursor-pointer transition-all space-y-3 group"
            >
              <div className="w-16 h-16 rounded-full bg-[#ff4a8d]/20 text-[#ff4a8d] mx-auto flex items-center justify-center group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-3xl">upload_file</span>
              </div>
              <div>
                <p className="font-['Sora'] font-bold text-white text-sm">
                  Haz clic para abrir tu Galería local
                </p>
                <p className="text-xs text-gray-400 mt-1 font-['Hanken_Grotesk']">
                  Soporta imágenes (JPG, PNG, WEBP) y videos (MP4, MOV).
                </p>
              </div>
              <button 
                type="button"
                className="px-4 py-2 bg-[#ff4a8d] text-white text-xs font-['Sora'] font-bold rounded-xl shadow-md shadow-[#ff4a8d]/30"
              >
                Explorar Archivos del Dispositivo
              </button>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black max-h-64 flex items-center justify-center group">
              {fileType === 'photo' ? (
                <img src={previewUrl} alt="Vista previa" className="max-h-60 w-full object-contain" />
              ) : (
                <video src={previewUrl} controls className="max-h-60 w-full" />
              )}
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                className="absolute top-2 right-2 p-2 bg-black/80 hover:bg-red-600 text-white rounded-full backdrop-blur-md transition-colors border border-white/20"
                title="Cambiar archivo"
              >
                <span className="material-symbols-outlined text-sm">delete</span>
              </button>
            </div>
          )}

          {/* Form Fields */}
          {previewUrl && (
            <div className="space-y-3 font-['Hanken_Grotesk'] text-xs">
              <div>
                <label className="block text-gray-300 font-bold mb-1">Título del Contenido</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Sesión Neón en el Estudio ✨"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#ff4a8d]"
                  required
                />
              </div>

              {/* Exclusive Content Toggle */}
              <div className="glass-card p-3 rounded-xl border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-white font-bold flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-amber-400 text-sm">lock</span>
                    Contenido Exclusivo VIP (De Pago)
                  </span>
                  <input
                    type="checkbox"
                    checked={isExclusive}
                    onChange={(e) => setIsExclusive(e.target.checked)}
                    className="w-4 h-4 accent-[#ff4a8d] cursor-pointer"
                  />
                </div>

                {isExclusive && (
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-gray-300">Precio de desbloqueo:</span>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="10"
                        max="2000"
                        step="10"
                        value={priceCoins}
                        onChange={(e) => setPriceCoins(Number(e.target.value))}
                        className="w-20 bg-black/60 border border-white/20 rounded-lg px-2 py-1 text-right text-white font-['JetBrains_Mono'] font-bold"
                      />
                      <span className="text-[#d9b9ff] font-['JetBrains_Mono'] font-bold">Monedas (C)</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Set as profile avatar option */}
              {fileType === 'photo' && (
                <label className="flex items-center gap-2 text-gray-300 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={setAsProfileAvatar}
                    onChange={(e) => setSetAsProfileAvatar(e.target.checked)}
                    className="w-4 h-4 accent-[#ff4a8d]"
                  />
                  <span>Establecer también como foto de perfil actual</span>
                </label>
              )}
            </div>
          )}

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-gray-300 font-['Sora'] font-bold text-xs hover:bg-white/5"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!previewUrl || isUploading}
              className={`flex-1 px-4 py-2.5 rounded-xl text-white font-['Sora'] font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
                !previewUrl || isUploading 
                  ? 'bg-gray-700 cursor-not-allowed opacity-50' 
                  : 'bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 shadow-[#ff4a8d]/30 active:scale-95'
              }`}
            >
              {isUploading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  Cargando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">cloud_upload</span>
                  Publicar en Galería
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
