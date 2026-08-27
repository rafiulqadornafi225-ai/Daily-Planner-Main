import React, { useState, useEffect } from 'react';
import { X, Smartphone, Apple, Chrome, Share2, PlusSquare, Check, Download, Info, Monitor } from 'lucide-react';

interface InstallGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallGuideModal: React.FC<InstallGuideModalProps> = ({ isOpen, onClose }) => {
  const [platform, setPlatform] = useState<'ios' | 'android' | 'desktop'>('ios');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Detect platform
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) {
      setPlatform('ios');
    } else if (/android/.test(ua)) {
      setPlatform('android');
    } else {
      setPlatform('desktop');
    }

    // Capture standard PWA installation prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Check if running in standalone display mode (already installed)
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const triggerNativeInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to install prompt: ${outcome}`);
    setDeferredPrompt(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Banner / Cover */}
        <div className="bg-black text-white p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white text-black flex items-center justify-center shadow-lg">
              <Smartphone className="w-6 h-6 stroke-[2px]" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-zinc-400 block">
                Progressive Web App (PWA)
              </span>
              <h3 className="font-display text-lg sm:text-xl font-bold">
                Download Mobile App
              </h3>
            </div>
          </div>
          
          <p className="text-xs text-zinc-300 mt-3 font-mono">
            Install this planner as a standalone lightweight app on your mobile home screen. No App Store or Google Play required!
          </p>
        </div>

        {/* Info Highlights */}
        <div className="bg-zinc-50 border-b border-zinc-200 p-4 grid grid-cols-3 gap-2 text-center text-[11px] font-mono text-zinc-600">
          <div className="bg-white p-2 rounded-xl border border-zinc-200">
            <span className="font-bold text-zinc-900 block mb-0.5">🚀 Instant</span>
            No Store downloads
          </div>
          <div className="bg-white p-2 rounded-xl border border-zinc-200">
            <span className="font-bold text-zinc-900 block mb-0.5">💾 100% Offline</span>
            Caches tasks locally
          </div>
          <div className="bg-white p-2 rounded-xl border border-zinc-200">
            <span className="font-bold text-zinc-900 block mb-0.5">📱 Standalone</span>
            Launches full screen
          </div>
        </div>

        {/* Steps and Guide Body */}
        <div className="p-6 space-y-5">
          {/* Platform Tabs Selector */}
          <div className="flex items-center bg-zinc-100 p-1 rounded-xl border border-zinc-200">
            <button
              type="button"
              onClick={() => setPlatform('ios')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                platform === 'ios'
                  ? 'bg-white text-black shadow-xs'
                  : 'text-zinc-500 hover:text-black'
              }`}
            >
              <Apple className="w-3.5 h-3.5" />
              iPhone / iOS
            </button>
            <button
              type="button"
              onClick={() => setPlatform('android')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                platform === 'android'
                  ? 'bg-white text-black shadow-xs'
                  : 'text-zinc-500 hover:text-black'
              }`}
            >
              <Chrome className="w-3.5 h-3.5" />
              Android Mobile
            </button>
            <button
              type="button"
              onClick={() => setPlatform('desktop')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                platform === 'desktop'
                  ? 'bg-white text-black shadow-xs'
                  : 'text-zinc-500 hover:text-black'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Desktop / PC
            </button>
          </div>

          {isInstalled ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
              <Check className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <p className="text-sm font-bold text-emerald-900">App already installed!</p>
              <p className="text-xs text-emerald-700 mt-1">
                You are currently running the planner in standalone app mode directly from your home screen. Excellent!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* iOS Instructions */}
              {platform === 'ios' && (
                <div className="space-y-3.5">
                  <p className="text-xs text-zinc-500 font-semibold uppercase font-mono">
                    Follow these 4 simple steps to install:
                  </p>
                  
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">1</span>
                      <p className="text-xs sm:text-sm text-zinc-800">
                        Open this website in the <strong className="font-bold text-black">Safari</strong> browser on your iPhone or iPad.
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">2</span>
                      <p className="text-xs sm:text-sm text-zinc-800 flex flex-wrap items-center gap-1.5">
                        Tap the Safari <span className="inline-flex items-center gap-1 bg-zinc-100 border border-zinc-200 px-1.5 py-0.5 rounded-md font-bold text-xs"><Share2 className="w-3.5 h-3.5 text-blue-500" /> Share button</span> at the bottom of the screen.
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">3</span>
                      <p className="text-xs sm:text-sm text-zinc-800">
                        Scroll down the options list and select <strong className="font-bold text-black">"Add to Home Screen"</strong>.
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">4</span>
                      <p className="text-xs sm:text-sm text-zinc-800 flex flex-wrap items-center gap-1">
                        Tap <span className="bg-blue-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-sm">Add</span> in the top right. The planner will instantly appear as an app icon on your device!
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Android Instructions */}
              {platform === 'android' && (
                <div className="space-y-4">
                  {deferredPrompt ? (
                    <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-center space-y-3">
                      <Download className="w-8 h-8 text-black mx-auto" />
                      <div>
                        <p className="text-sm font-bold text-zinc-900">Your device supports direct download!</p>
                        <p className="text-xs text-zinc-500 mt-0.5">Click below to install the planner instantly.</p>
                      </div>
                      <button
                        type="button"
                        onClick={triggerNativeInstall}
                        className="w-full bg-black text-white py-2.5 rounded-xl text-xs font-bold hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 shadow-md"
                      >
                        <Download className="w-4 h-4 stroke-[2.5px]" />
                        Install App Now
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      <p className="text-xs text-zinc-500 font-semibold uppercase font-mono">
                        How to manually add to your Android device:
                      </p>

                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">1</span>
                          <p className="text-xs sm:text-sm text-zinc-800">
                            Open this page in <strong className="font-bold text-black">Google Chrome</strong> or your default browser.
                          </p>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">2</span>
                          <p className="text-xs sm:text-sm text-zinc-800">
                            Tap the menu icon (the three vertical dots <strong className="font-bold text-black">⋮</strong>) in the upper-right corner.
                          </p>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">3</span>
                          <p className="text-xs sm:text-sm text-zinc-800">
                            Tap <strong className="font-bold text-black">"Add to Home screen"</strong> or <strong className="font-bold text-black">"Install app"</strong>.
                          </p>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">4</span>
                          <p className="text-xs sm:text-sm text-zinc-800">
                            Confirm by clicking <strong className="font-bold text-black">Add</strong>. The app will be placed on your home screen and drawer!
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Desktop Instructions */}
              {platform === 'desktop' && (
                <div className="space-y-4">
                  {deferredPrompt ? (
                    <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-2xl text-center space-y-3">
                      <Monitor className="w-8 h-8 text-black mx-auto" />
                      <div>
                        <p className="text-sm font-bold text-zinc-900">Install as a Desktop Application</p>
                        <p className="text-xs text-zinc-500 mt-0.5">Run the planner in its own standalone, distraction-free desktop window.</p>
                      </div>
                      <button
                        type="button"
                        onClick={triggerNativeInstall}
                        className="w-full bg-black text-white py-2.5 rounded-xl text-xs font-bold hover:bg-zinc-800 transition-all flex items-center justify-center gap-2 shadow-md"
                      >
                        <Download className="w-4 h-4 stroke-[2.5px]" />
                        Install Desktop App
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      <p className="text-xs text-zinc-500 font-semibold uppercase font-mono">
                        Easy Desktop Installation:
                      </p>

                      <div className="space-y-3">
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">1</span>
                          <p className="text-xs sm:text-sm text-zinc-800">
                            Look at your browser's <strong className="font-bold text-black">URL Address Bar</strong> at the very top of Chrome or Edge.
                          </p>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">2</span>
                          <p className="text-xs sm:text-sm text-zinc-800 flex flex-wrap items-center gap-1">
                            Click the <strong className="font-bold text-black">"Install App"</strong> icon (which looks like a computer monitor with an arrow, or a plus icon) in the right side of the URL bar.
                          </p>
                        </div>

                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-mono shrink-0 font-bold mt-0.5">3</span>
                          <p className="text-xs sm:text-sm text-zinc-800">
                            Select <strong className="font-bold text-black">Install</strong>. It will launch as a beautiful desktop tool and add a shortcut to your desktop!
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Footer Warning */}
          <div className="flex items-start gap-2 p-3 bg-zinc-100 rounded-xl border border-zinc-200">
            <Info className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <p className="text-[10px] leading-relaxed text-zinc-500 font-mono">
              Note: This Progressive Web App (PWA) stores your personal schedules and checkboxes locally on your device. Clearing your browser cache or switching devices will start a fresh plan, unless you use the "Backup JSON" / "Restore JSON" buttons in the planner header to synchronize manually.
            </p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end p-4 border-t border-zinc-100 bg-zinc-50">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-black text-white text-xs font-bold uppercase tracking-wider text-center hover:bg-zinc-800 transition-colors shadow-sm"
          >
            Got It, Thanks!
          </button>
        </div>

      </div>
    </div>
  );
};
