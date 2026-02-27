
import React, { useState, useEffect } from 'react';
import { Copy, Check, Languages, Github } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { translations, Language } from './translations';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [smdpAddress, setSmdpAddress] = useState('');
  const [matchingId, setMatchingId] = useState('');
  const [smdpOid, setSmdpOid] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const t = translations[lang];

  // eSIM Activation Code format: 1$SMDP_ADDRESS$MATCHING_ID$SMDP_OID
  const activationCodeValue = `1$${smdpAddress}$${matchingId}${smdpOid ? '$' + smdpOid : ''}`;
  const scannableUri = `LPA:${activationCodeValue}`;
  const permanentLink = `https://lpa.yecraft.com/${scannableUri}`;

  const copyToClipboard = async (text: string, fieldId: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldId);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'zh' : 'en');
  };

  const handleSmdpChange = (value: string) => {
    let cleanValue = value.trim();
    
    // Check if it's a full activation code (starts with LPA: or 1$)
    if (cleanValue.toUpperCase().startsWith('LPA:')) {
      cleanValue = cleanValue.substring(4);
    }

    if (cleanValue.startsWith('1$')) {
      const parts = cleanValue.split('$');
      if (parts.length >= 2) {
        // Domain format restriction: alphanumeric, dots, hyphens
        setSmdpAddress((parts[1] || '').replace(/[^a-zA-Z0-9.-]/g, ''));
      }
      if (parts.length >= 3) {
        // Filter alphanumeric and hyphens for matching ID from code
        setMatchingId((parts[2] || '').replace(/[^a-zA-Z0-9-]/g, ''));
      }
      
      // Handle OID parsing
      if (parts.length === 4) {
        setSmdpOid((parts[3] || '').replace(/[^0-9]/g, ''));
      } else if (parts.length >= 5) {
        setSmdpOid((parts[4] || '').replace(/[^0-9]/g, ''));
      } else {
        setSmdpOid('');
      }
    } else {
      // Domain format restriction: alphanumeric, dots, hyphens
      const domainValue = value.replace(/[^a-zA-Z0-9.-]/g, '');
      setSmdpAddress(domainValue);
    }
  };

  useEffect(() => {
    // Parse LPA string from URL path if present
    // Example: /LPA:1$rsp.truphone.com$MATCHING_ID
    const path = window.location.pathname.substring(1); // Remove leading slash
    if (path && (path.toUpperCase().startsWith('LPA:') || path.startsWith('1$'))) {
      handleSmdpChange(decodeURIComponent(path));
    }
  }, []);

  const handleMatchingIdChange = (value: string) => {
    // Alphanumeric and hyphens
    const filtered = value.replace(/[^a-zA-Z0-9-]/g, '');
    setMatchingId(filtered);
  };

  const handleOidChange = (value: string) => {
    // Numeric only
    const filtered = value.replace(/[^0-9]/g, '');
    setSmdpOid(filtered);
  };

  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden text-slate-900">
      {/* Minimal Header */}
      <header className="px-6 py-3 border-b border-slate-50 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white">
              <rect x="2" y="5" width="20" height="14" rx="3" stroke="currentColor" strokeWidth="2"/>
              <rect x="13" y="8" width="6" height="8" rx="1" fill="currentColor"/>
              <path d="M6 9H9M6 12H9M6 15H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="text-sm sm:text-base font-black tracking-tighter text-slate-800">{t.title}</span>
        </div>
        
        <button 
          onClick={toggleLanguage}
          className="flex items-center space-x-1.5 bg-slate-50 hover:bg-slate-100 text-slate-500 px-3 py-1 rounded transition-all text-[9px] font-bold border border-slate-100"
        >
          <Languages size={10} />
          <span>{lang === 'en' ? '中文' : 'English'}</span>
        </button>
      </header>

      {/* Main Content - Flat Layout */}
      <main className="flex-grow overflow-y-auto p-4 sm:p-8 max-w-5xl mx-auto w-full flex flex-col">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center flex-grow">
          
          {/* QR Code Display - Order 1 on mobile, Order 2 on desktop */}
          <div className="lg:col-span-5 order-1 lg:order-2 flex flex-col items-center justify-center">
            <div className="flex flex-col items-center w-full max-w-[240px]">
              <div className="bg-white border border-slate-100 rounded-2xl p-5 sm:p-6 shadow-sm relative group transition-all hover:shadow-md flex items-center justify-center">
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-[#1e90ff] text-white text-[9px] font-black px-3 py-1 rounded-full tracking-widest shadow-md whitespace-nowrap z-10">
                  {t.scannableNow}
                </div>
                <div className="bg-white p-1 flex items-center justify-center">
                  <QRCodeSVG 
                    value={scannableUri}
                    size={200}
                    level="H"
                    includeMargin={false}
                    fgColor="#1e90ff"
                    bgColor="#ffffff"
                    className="w-full max-w-[160px] sm:max-w-[200px] h-auto"
                  />
                </div>
              </div>
              
              <div className="mt-4 w-full space-y-1.5">
                <label className="block text-[10px] font-bold text-slate-400 tracking-widest px-1.5 mb-0.5">
                  {t.shareableLink}
                </label>
                <div className="flex items-center bg-slate-50 border border-slate-100 rounded-lg px-2 transition-all hover:border-blue-100">
                  <a 
                    href={permanentLink}
                    target="_blank"
                    className="w-full px-2 py-2 text-[10px] text-blue-500 truncate italic hover:underline font-medium"
                    title={t.openLink}
                  >
                    {permanentLink}
                  </a>
                  <button 
                    onClick={() => copyToClipboard(permanentLink, 'link')}
                    className="p-1 text-slate-300 hover:text-blue-500 transition-all shrink-0"
                    title={t.copyLink}
                  >
                    {copiedField === 'link' ? <Check size={14} className="text-green-500" /> : <Copy size={14} strokeWidth={2.5} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Form Inputs - Order 2 on mobile, Order 1 on desktop */}
          <div className="lg:col-span-7 space-y-4 order-2 lg:order-1">
            <div className="space-y-3.5">
              {/* SM-DP+ Address */}
              <div className="group">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-500 tracking-wide">{t.smdpLabel}</label>
                  <span className="text-slate-300 text-[9px] font-bold tracking-widest">{t.required}</span>
                </div>
                <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/5 transition-all">
                  <input
                    type="text"
                    placeholder={t.placeholderSmdp}
                    value={smdpAddress}
                    onChange={(e) => handleSmdpChange(e.target.value)}
                    className="w-full bg-transparent px-2 py-2.5 text-xs font-mono text-slate-700 focus:outline-none"
                  />
                  <button 
                    onClick={() => copyToClipboard(smdpAddress, 'smdp')}
                    className="p-1 text-slate-300 hover:text-blue-500 transition-all shrink-0"
                    title={t.copyAddress}
                  >
                    {copiedField === 'smdp' ? <Check size={16} className="text-green-500" /> : <Copy size={16} strokeWidth={2.2} />}
                  </button>
                </div>
              </div>

              {/* Matching ID */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-500 tracking-wide">{t.matchingIdLabel}</label>
                  <span className="text-slate-300 text-[9px] font-bold tracking-widest">{t.required}</span>
                </div>
                <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/5 transition-all">
                  <input
                    type="text"
                    placeholder={t.placeholderMatching}
                    value={matchingId}
                    onChange={(e) => handleMatchingIdChange(e.target.value)}
                    className="w-full bg-transparent px-2 py-2.5 text-xs font-mono text-slate-700 focus:outline-none"
                  />
                  <button 
                    onClick={() => copyToClipboard(matchingId, 'matching')}
                    className="p-1 text-slate-300 hover:text-blue-500 transition-all shrink-0"
                    title={t.copyMatchingId}
                  >
                    {copiedField === 'matching' ? <Check size={16} className="text-green-500" /> : <Copy size={16} strokeWidth={2.2} />}
                  </button>
                </div>
              </div>

              {/* SM-DP+ OID */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-slate-500 tracking-wide">{t.smdpOidLabel}</label>
                  <span className="text-slate-300 text-[9px] font-bold tracking-widest">{t.optional}</span>
                </div>
                <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-500/5 transition-all">
                  <input
                    type="text"
                    placeholder={t.placeholderOid}
                    value={smdpOid}
                    onChange={(e) => handleOidChange(e.target.value)}
                    className="w-full bg-transparent px-2 py-2.5 text-xs font-mono text-slate-700 focus:outline-none"
                  />
                  <button 
                    onClick={() => copyToClipboard(smdpOid, 'oid')}
                    className="p-1 text-slate-300 hover:text-blue-500 transition-all shrink-0"
                    title={t.copyOid}
                  >
                    {copiedField === 'oid' ? <Check size={16} className="text-green-500" /> : <Copy size={16} strokeWidth={2.2} />}
                  </button>
                </div>
              </div>

              {/* LPA Result */}
              <div className="pt-2">
                <label className="block text-[11px] font-bold text-slate-500 tracking-wide mb-1.5">{t.lpaStringLabel}</label>
                <div className="relative bg-slate-50 border border-slate-100 rounded-xl p-4 transition-all flex items-center justify-between gap-3">
                  <div className="font-mono text-blue-600 font-bold break-all text-[10px] flex-grow leading-relaxed">
                    {scannableUri}
                  </div>
                  <button 
                    onClick={() => copyToClipboard(scannableUri, 'full')}
                    className="shrink-0 p-2 text-blue-500 hover:bg-white hover:shadow-sm rounded-lg transition-all"
                    title={t.copyLpaString}
                  >
                    {copiedField === 'full' ? <Check size={18} className="text-green-600" /> : <Copy size={18} strokeWidth={2.5} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Footer - Now inside scrollable main */}
        <footer className="mt-auto pt-12 pb-6 flex items-center justify-center space-x-4 text-[9px] font-bold tracking-widest text-slate-300">
          <span>&copy; {new Date().getFullYear()} <a href="mailto:yecraft@yecraft.com" className="hover:text-blue-500 transition-colors">Yecraft</a></span>
          <span className="opacity-30">|</span>
          <a
            href="https://github.com/Yecraft2025/LPA-QR"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 hover:text-blue-500 transition-colors"
          >
            <Github size={10} />
            <span>GitHub</span>
          </a>
          <span className="opacity-30">|</span>
          <a href="https://store.estk.me/?apply-promocode=YECRAFT&aid=YECRAFT"  target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 transition-colors">ESTKme</a>
        </footer>
      </main>
    </div>
  );
}
