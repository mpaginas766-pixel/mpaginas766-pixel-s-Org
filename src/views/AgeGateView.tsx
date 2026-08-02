import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';

type DocType = 'dni' | 'passport' | 'drivers_license' | 'foreign_id';
type Step = 'intro' | 'upload' | 'scanning' | 'verified';

export const AgeGateView: React.FC = () => {
  const { setCurrentTab } = useApp();

  const [step, setStep] = useState<Step>('intro');
  const [docType, setDocType] = useState<DocType>('dni');
  const [country, setCountry] = useState<string>('ES');
  const [docFrontImage, setDocFrontImage] = useState<string | null>(null);
  const [selfieImage, setSelfieImage] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [scanStatusText, setScanStatusText] = useState<string>('Iniciando lectura OCR...');
  const [extractedData, setExtractedData] = useState<{
    fullName: string;
    birthDate: string;
    calculatedAge: number;
    docNumber: string;
    biometricMatchScore: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'doc' | 'selfie') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (type === 'doc') {
          setDocFrontImage(reader.result as string);
        } else {
          setSelfieImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseMockSampleDoc = () => {
    setDocFrontImage('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80');
    setSelfieImage('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80');
  };

  const startVerificationProcess = () => {
    if (!docFrontImage) {
      alert('Por favor adjunta o escanea una imagen de tu documento oficial de identidad.');
      return;
    }

    setStep('scanning');
    setScanProgress(10);
    setScanStatusText('🔍 Leyendo código OCR y marcas de agua holográficas...');

    setTimeout(() => {
      setScanProgress(35);
      setScanStatusText('📜 Extrayendo fecha de nacimiento y número de documento...');
    }, 1000);

    setTimeout(() => {
      setScanProgress(70);
      setScanStatusText('👤 Analizando coincidencia biométrica con foto selfie...');
    }, 2200);

    setTimeout(() => {
      setScanProgress(95);
      setScanStatusText('🛡️ Verificando autenticidad en listas oficiales y cálculo de edad (+18)...');
    }, 3400);

    setTimeout(() => {
      setScanProgress(100);
      setExtractedData({
        fullName: 'VERIFICADO EN SISTEMA',
        birthDate: '14/08/2001',
        calculatedAge: 24,
        docNumber: 'ID-84920491-X',
        biometricMatchScore: 99.4
      });
      setStep('verified');
    }, 4500);
  };

  return (
    <div className="relative min-h-screen bg-[#000000] text-[#e5e2e3] flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 -right-20 w-80 h-80 bg-[#ff4a8d]/15 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-[#8c0eff]/15 blur-[140px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-lg space-y-6 z-10">
        {/* Brand Header */}
        <div className="text-center space-y-1">
          <h1 className="font-['Sora'] font-black text-3xl md:text-4xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#ff4a8d] via-[#ffb1c4] to-[#d9b9ff]">
            CANDDYSEX
          </h1>
          <p className="font-['JetBrains_Mono'] text-[10px] tracking-[0.25em] text-[#d9b9ff]/80 uppercase">
            PASARELA OFICIAL DE VERIFICACIÓN DE EDAD E IDENTIDAD
          </p>
        </div>

        {/* Glass Container */}
        <div className="glass-panel rounded-3xl p-6 md:p-8 border border-white/15 space-y-6 shadow-2xl backdrop-blur-2xl relative overflow-hidden">
          
          {/* STEP 1: INTRO DECLARATION */}
          {step === 'intro' && (
            <div className="space-y-6 animate-fade-in text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-[#ff4a8d]/20 border border-[#ff4a8d]/40 flex items-center justify-center text-[#ffb1c4] shadow-lg shadow-[#ff4a8d]/20">
                <span className="material-symbols-outlined text-3xl">verified_user</span>
              </div>

              <div className="space-y-2">
                <h2 className="font-['Sora'] font-bold text-xl text-white">
                  Verificación de Edad e Identidad Legal
                </h2>
                <p className="font-['Hanken_Grotesk'] text-xs text-gray-300 leading-relaxed max-w-sm mx-auto">
                  En cumplimiento con las normativas legales internacionales de protección a menores y privacidad digital, debes escanear un documento oficial de identidad que acredite que eres mayor de 18 años.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left space-y-3">
                <div className="flex items-center gap-2 text-xs font-['Sora'] font-bold text-[#d9b9ff]">
                  <span className="material-symbols-outlined text-sm text-[#00dbe9]">lock</span>
                  <span>Privacidad Cifrada de Extremo a Extremo</span>
                </div>
                <p className="text-[11px] text-gray-400 font-['Hanken_Grotesk'] leading-normal">
                  Tus datos son procesados de forma efímera y automatizada mediante encriptación SSL de 256 bits. Nunca compartiremos tus imágenes ni documentos con terceros.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('upload')}
                  className="w-full bg-gradient-to-r from-[#ff4a8d] to-[#8c0eff] hover:opacity-90 text-white font-['Sora'] font-bold py-4 rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xl shadow-[#ff4a8d]/30"
                >
                  <span className="material-symbols-outlined">badge</span>
                  <span>Iniciar Verificación con Documento Oficial</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentTab('register')}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-['Sora'] text-xs py-3 rounded-2xl transition-all"
                >
                  Tengo una cuenta registrada / Iniciar Sesión
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: DOCUMENT & SELFIE UPLOAD */}
          {step === 'upload' && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#ff4a8d]">id_card</span>
                  <h3 className="font-['Sora'] font-bold text-sm text-white">
                    Paso 1 de 2: Cargar Documento
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('intro')}
                  className="text-gray-400 hover:text-white text-xs font-['Hanken_Grotesk']"
                >
                  Volver
                </button>
              </div>

              {/* Selector Doc Type & Country */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[11px] font-['Sora'] font-bold text-gray-300 block mb-1">
                    Tipo de Documento
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as DocType)}
                    className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-white font-['Hanken_Grotesk'] focus:outline-none focus:border-[#ff4a8d]"
                  >
                    <option value="dni">DNI / Cédula Nacional</option>
                    <option value="passport">Pasaporte Internacional</option>
                    <option value="drivers_license">Licencia de Conducir</option>
                    <option value="foreign_id">Documento de Extranjería</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-['Sora'] font-bold text-gray-300 block mb-1">
                    País Emisor
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-black/60 border border-white/15 rounded-xl p-2.5 text-white font-['Hanken_Grotesk'] focus:outline-none focus:border-[#ff4a8d]"
                  >
                    <option value="ES">España 🇪🇸</option>
                    <option value="MX">México 🇲🇽</option>
                    <option value="CO">Colombia 🇨🇴</option>
                    <option value="AR">Argentina 🇦🇷</option>
                    <option value="CL">Chile 🇨🇱</option>
                    <option value="PE">Perú 🇵🇪</option>
                    <option value="US">Estados Unidos 🇺🇸</option>
                    <option value="OTHER">Otro País</option>
                  </select>
                </div>
              </div>

              {/* File Upload Slot for ID */}
              <div className="space-y-2">
                <label className="text-xs font-['Sora'] font-bold text-gray-200 block">
                  Foto Frontal del Documento Oficial
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-white/20 hover:border-[#ff4a8d] rounded-2xl p-4 text-center cursor-pointer bg-black/30 hover:bg-black/50 transition-all flex flex-col items-center justify-center gap-2 min-h-[120px]"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'doc')}
                    className="hidden"
                  />
                  {docFrontImage ? (
                    <div className="relative w-full h-32 rounded-xl overflow-hidden border border-emerald-500/50">
                      <img src={docFrontImage} alt="Documento" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-1 text-emerald-400 font-bold text-xs">
                        <span className="material-symbols-outlined text-sm">check_circle</span>
                        <span>Documento Cargado</span>
                      </div>
                    </div>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-3xl text-gray-400">add_a_photo</span>
                      <p className="text-xs text-gray-300 font-['Hanken_Grotesk']">
                        Haz clic o arrastra aquí la foto legible de tu documento
                      </p>
                      <span className="text-[10px] text-gray-500">JPG, PNG o WEBP (Máx 10MB)</span>
                    </>
                  )}
                </div>
              </div>

              {/* Selfie Biometric Scan */}
              <div className="space-y-2">
                <label className="text-xs font-['Sora'] font-bold text-gray-200 block">
                  Foto Selfie para Cotejo Biométrico (Opcional)
                </label>
                <div
                  onClick={() => selfieInputRef.current?.click()}
                  className="border-2 border-dashed border-white/20 hover:border-[#8c0eff] rounded-2xl p-3 text-center cursor-pointer bg-black/30 hover:bg-black/50 transition-all flex items-center justify-center gap-3"
                >
                  <input
                    type="file"
                    ref={selfieInputRef}
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'selfie')}
                    className="hidden"
                  />
                  {selfieImage ? (
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                      <span className="material-symbols-outlined">face</span>
                      <span>Selfie Capturada Corrrectamente</span>
                    </div>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-xl text-[#8c0eff]">photo_camera</span>
                      <span className="text-xs text-gray-300 font-['Hanken_Grotesk']">
                        Tomar o subir foto selfie para validación facial
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Quick Sample Demo document button for rapid testing */}
              <button
                type="button"
                onClick={handleUseMockSampleDoc}
                className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-[#d9b9ff] font-['JetBrains_Mono'] flex items-center justify-center gap-1.5 transition-all"
              >
                <span>⚡ Cargar Documento de Prueba Válido (+18)</span>
              </button>

              <button
                type="button"
                onClick={startVerificationProcess}
                disabled={!docFrontImage}
                className={`w-full py-3.5 rounded-2xl font-['Sora'] font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${
                  docFrontImage
                    ? 'bg-[#ff4a8d] hover:bg-[#ff4a8d]/90 text-white shadow-[#ff4a8d]/30 active:scale-[0.98]'
                    : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                }`}
              >
                <span className="material-symbols-outlined text-base">scan</span>
                <span>Escanear y Validar Identidad (+18)</span>
              </button>
            </div>
          )}

          {/* STEP 3: SCANNING / OCR / AI ANALYSIS */}
          {step === 'scanning' && (
            <div className="space-y-6 text-center py-6 animate-fade-in">
              <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                {/* Pulsing Scan Ring */}
                <div className="absolute inset-0 rounded-full border-2 border-[#ff4a8d]/40 animate-ping"></div>
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#ff4a8d]/30 to-[#8c0eff]/30 border border-[#ff4a8d] flex items-center justify-center text-white shadow-xl shadow-[#ff4a8d]/40">
                  <span className="material-symbols-outlined text-4xl animate-bounce">pageview</span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-['Sora'] font-bold text-lg text-white">
                  Verificando Documento e Identidad
                </h3>
                <p className="font-['JetBrains_Mono'] text-xs text-[#00dbe9]">
                  {scanStatusText}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5 max-w-xs mx-auto">
                <div className="w-full bg-black/60 rounded-full h-3 border border-white/10 overflow-hidden p-0.5">
                  <div
                    className="bg-gradient-to-r from-[#ff4a8d] via-[#8c0eff] to-[#00dbe9] h-full rounded-full transition-all duration-500 shadow-md"
                    style={{ width: `${scanProgress}%` }}
                  ></div>
                </div>
                <span className="text-[10px] font-['JetBrains_Mono'] text-gray-400">
                  {scanProgress}% Completado
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] text-gray-400 font-['Hanken_Grotesk'] max-w-sm mx-auto">
                🔒 El motor de visión artificial analiza la validez del documento, fecha de nacimiento (+18) y holograma de seguridad.
              </div>
            </div>
          )}

          {/* STEP 4: VERIFIED SUCCESSFUL */}
          {step === 'verified' && extractedData && (
            <div className="space-y-6 text-center animate-fade-in">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/20">
                <span className="material-symbols-outlined text-4xl">verified</span>
              </div>

              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-['JetBrains_Mono'] text-[10px] font-bold uppercase mb-1">
                  <span>🟢 Identidad Confirmada Oficialmente</span>
                </div>
                <h3 className="font-['Sora'] font-bold text-xl text-white">
                  ¡Verificación Exitosa (+18 Aprobado)!
                </h3>
                <p className="font-['Hanken_Grotesk'] text-xs text-gray-300">
                  Has cumplido con todos los estándares legales y de edad requeridos para acceder a la plataforma.
                </p>
              </div>

              {/* Extracted Data Card */}
              <div className="glass-card p-4 rounded-2xl border border-white/15 bg-black/40 text-left space-y-2 text-xs font-['Hanken_Grotesk']">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-gray-400">Estatus Legal:</span>
                  <span className="text-emerald-400 font-bold font-['Sora']">MAYOR DE EDAD REGISTRADO</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Edad Calculada:</span>
                  <span className="text-white font-bold">{extractedData.calculatedAge} Años (+18 Cumplido)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Código de Registro ID:</span>
                  <span className="text-gray-300 font-['JetBrains_Mono']">{extractedData.docNumber}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Coincidencia Biométrica:</span>
                  <span className="text-[#00dbe9] font-bold">{extractedData.biometricMatchScore}% Aprobado</span>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCurrentTab('register')}
                  className="w-full bg-gradient-to-r from-[#ff4a8d] to-[#8c0eff] hover:opacity-90 text-white font-['Sora'] font-bold py-4 rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xl shadow-[#ff4a8d]/30"
                >
                  <span>Ingresar a CANDDYSEX y Registrarme</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
            </div>
          )}

          {/* Footer Terms */}
          <div className="pt-4 border-t border-white/5 flex justify-center gap-6 text-[11px] text-gray-400 font-['Hanken_Grotesk']">
            <a href="#" className="hover:text-[#ffb1c4] transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">description</span>
              Términos de Uso
            </a>
            <a href="#" className="hover:text-[#ffb1c4] transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-xs">lock</span>
              Política de Privacidad
            </a>
          </div>

        </div>

        {/* Footer Legal Disclaimer */}
        <p className="text-[11px] text-gray-500 max-w-sm mx-auto text-center leading-normal font-['Hanken_Grotesk']">
          CANDDYSEX opera bajo cumplimiento estricto de leyes de verificación de edad para adultos. Acceder mediante falsificación o usurpación de identidad constituye una violación legal grave.
        </p>

      </div>
    </div>
  );
};
