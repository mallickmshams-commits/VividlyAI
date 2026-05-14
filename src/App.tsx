/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Settings, 
  Library, 
  Layers, 
  Sparkles, 
  Cloud, 
  Download, 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack,
  Video,
  Music,
  Type,
  Image as ImageIcon,
  ChevronRight,
  User,
  LogOut,
  HelpCircle,
  CreditCard,
  Trash2,
  Wand2,
  X,
  Loader2,
  LogIn
} from 'lucide-react';
import { useEditor } from './useEditor';
import { aiService } from './services/aiService';
import { MediaAsset } from './types';
import { auth } from './lib/firebase';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from 'firebase/auth';

export default function App() {
  const [activeTab, setActiveTab] = useState<'editor' | 'projects' | 'settings'>('editor');
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  if (!user) {
    return (
      <div className="flex h-screen w-full bg-zinc-950 items-center justify-center p-4">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="flex flex-col items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/20">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <div className="space-y-1">
              <h1 className="text-4xl font-bold tracking-tight text-white font-serif">Vividly <span className="text-indigo-400 italic">AI</span></h1>
              <p className="text-xs text-zinc-500 uppercase tracking-[0.3em] font-bold">Pro Creator Studio</p>
            </div>
          </div>
          
          <button 
            onClick={handleLogin}
            className="w-full py-4 bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-3xl font-bold flex items-center justify-center gap-3 hover:bg-zinc-800 transition-all shadow-xl group"
          >
            <div className="bg-white/10 p-1.5 rounded-lg group-hover:bg-white/20 transition-colors">
              <LogIn className="w-4 h-4" />
            </div>
            Sign in with Google
          </button>
          
          <p className="text-[10px] text-zinc-600 uppercase font-bold tracking-widest leading-loose">
            Connect your cloud storage <br/> and start creating
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      <AnimatePresence>
        {showOnboarding && (
          <OnboardingModal onComplete={() => setShowOnboarding(false)} />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <nav className="w-16 md:w-20 border-r border-zinc-900/50 flex flex-col items-center py-6 gap-8 bg-zinc-950 z-50">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-4 cursor-pointer hover:scale-105 transition-transform" onClick={() => setActiveTab('editor')}>
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        
        <SidebarItem 
          icon={<Video />} 
          active={activeTab === 'editor'} 
          onClick={() => setActiveTab('editor')} 
          label="Editor"
        />
        <SidebarItem 
          icon={<Library />} 
          active={activeTab === 'projects'} 
          onClick={() => setActiveTab('projects')} 
          label="Library"
        />
        <SidebarItem 
          icon={<Cloud />} 
          active={false} 
          onClick={() => {}} 
          label="Cloud"
        />
        
        <div className="mt-auto flex flex-col gap-6 items-center">
          <SidebarItem 
            icon={<Settings />} 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
            label="Settings"
          />
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border border-white/10 ring-2 ring-zinc-900 ring-offset-2 ring-offset-zinc-950"></div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {activeTab === 'editor' && <EditorView />}
        {activeTab === 'projects' && <LibraryView />}
        {activeTab === 'settings' && <SettingsView onLogout={handleLogout} />}
      </main>
    </div>
  );
}

function SidebarItem({ icon, active, onClick, label }: { icon: React.ReactNode, active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`relative group p-3 rounded-2xl transition-all duration-500 ${
        active 
          ? 'bg-indigo-500/10 text-indigo-400' 
          : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
      }`}
    >
      {icon}
      <span className="absolute left-full ml-4 px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-[10px] font-bold uppercase tracking-widest text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-2xl">
        {label}
      </span>
      {active && (
        <motion.div 
          layoutId="sidebar-active"
          className="absolute left-0 w-1.5 h-6 bg-indigo-500 rounded-r-full -translate-x-full"
        />
      )}
    </button>
  );
}

function OnboardingModal({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const steps = [
    {
      title: "Vividly Studios",
      description: "Direct hyper-realistic AI scenes with cinema-grade control. Your vision, rendered instantly.",
      icon: <Sparkles className="w-12 h-12 text-indigo-400" />
    },
    {
      title: "Atmospheric Precision",
      description: "Control lighting, mood, and camera angles using our advanced scene directive engine.",
      icon: <Video className="w-12 h-12 text-purple-400" />
    },
    {
      title: "Bento Workflow",
      description: "A centralized studio experience for projects, assets, and batch rendering.",
      icon: <Cloud className="w-12 h-12 text-blue-400" />
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-zinc-900 border border-zinc-800 p-10 rounded-[2.5rem] max-w-md w-full shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-10 opacity-5">
           <Sparkles className="w-32 h-32 text-indigo-500" />
        </div>

        <div className="flex flex-col items-center text-center gap-8 relative z-10">
          <div className="p-6 bg-zinc-950 rounded-[2rem] border border-zinc-800 shadow-inner">
            {steps[step].icon}
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-bold tracking-tight text-white mb-2">{steps[step].title}</h2>
            <p className="text-sm text-zinc-400 leading-relaxed font-medium">{steps[step].description}</p>
          </div>
          
          <div className="flex gap-3 mb-4">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === step ? 'w-8 bg-indigo-500 shadow-lg shadow-indigo-500/40' : 'w-2 bg-zinc-800'
                }`}
              />
            ))}
          </div>

          <button 
            onClick={() => step < steps.length - 1 ? setStep(step + 1) : onComplete()}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[1.5rem] font-bold transition-all flex items-center justify-center gap-3 group shadow-xl shadow-indigo-600/20"
          >
            {step === steps.length - 1 ? 'Start Creating' : 'Continue'}
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function EditorView() {
  const { 
    project, 
    addAsset, 
    addClip, 
    isPlaying, 
    setIsPlaying,
    currentTime,
    setCurrentTime,
    removeClip 
  } = useEditor();

  const [isGenerating, setIsGenerating] = useState(false);
  const [showGenModal, setShowGenModal] = useState(false);
  const [showTutorial, setShowTutorial] = useState(true);
  const [prompt, setPrompt] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const directive = await aiService.planScene(prompt);
      const videoUrl = await aiService.generateVideoClip(directive);
      
      const newAsset: MediaAsset = {
        id: Math.random().toString(36).substr(2, 9),
        name: directive.description.slice(0, 20) + '...',
        url: videoUrl,
        type: 'video',
        duration: directive.duration
      };
      
      addAsset(newAsset);
      addClip(newAsset.id);
      setShowGenModal(false);
      setPrompt('');
      setShowTutorial(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const currentClip = project.clips.find(c => 
    currentTime >= c.position && currentTime <= c.position + c.duration
  );
  const currentAsset = currentClip ? project.assets.find(a => a.id === currentClip.assetId) : null;

  return (
    <div className="flex-1 flex flex-col bg-zinc-950 relative">
      {/* Tutorial Overlay */}
      <AnimatePresence>
        {showTutorial && !showGenModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none"
          >
            <div className="bg-indigo-600/90 text-white p-6 rounded-[2rem] shadow-2xl max-w-xs relative pointer-events-auto border border-white/20 backdrop-blur-sm">
               <div className="absolute -bottom-2 left-12 w-4 h-4 bg-indigo-600 rotate-45 border-r border-b border-white/20" />
               <h4 className="font-bold flex items-center gap-2 mb-2 italic">
                 <Sparkles className="w-4 h-4" />
                 Pro Tip
               </h4>
               <p className="text-[11px] leading-relaxed font-bold uppercase tracking-tight">Click "Generate AI Clip" to create hyper-realistic visuals. Our engine handles lighting and cinema work automatically.</p>
               <button onClick={() => setShowTutorial(false)} className="mt-4 text-[10px] uppercase font-black tracking-widest hover:underline transition-all opacity-80">Dismiss</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Top Bar */}
      <header className="h-14 border-b border-zinc-900 px-6 flex items-center justify-between bg-zinc-950">
        <div className="flex items-center gap-4">
          <input 
            type="text" 
            value={project.name}
            onChange={() => {}}
            className="bg-transparent border-none text-xs font-bold uppercase tracking-[0.2em] text-zinc-400 focus:outline-none focus:ring-0"
          />
          <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded uppercase tracking-wider">Sequence v1.0</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-full mr-2">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-tighter">Live Engine</span>
          </div>
          <button className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors">
            Preview
          </button>
          <button className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2">
            <Download className="w-3 h-3" />
            Build Export
          </button>
        </div>
      </header>

      {/* Layout Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] min-h-0">
        {/* Assets Panel */}
        <aside className="hidden lg:flex flex-col border-r border-zinc-900 bg-zinc-950">
          <div className="p-5 flex items-center justify-between">
            <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">Vault</span>
            <button className="p-1.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-xl transition-all text-zinc-400">
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5 pt-0 space-y-4">
            <div className="grid grid-cols-1 gap-4">
              {project.assets.map(asset => (
                <div 
                  key={asset.id} 
                  draggable
                  onClick={() => addClip(asset.id)}
                  className="group bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-2.5 cursor-pointer hover:border-indigo-500/50 transition-all shadow-sm"
                >
                  <div className="aspect-video bg-zinc-950 rounded-xl overflow-hidden relative mb-2.5">
                    {asset.type === 'video' ? (
                      <video src={asset.url} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                    ) : (
                      <img src={asset.url} className="w-full h-full object-cover" />
                    )}
                    <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-zinc-950/80 backdrop-blur rounded text-[8px] font-mono font-bold text-zinc-400 border border-zinc-800">
                      {asset.duration?.toFixed(1)}S
                    </div>
                  </div>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight px-1 truncate">{asset.name}</p>
                </div>
              ))}
              <button 
                onClick={() => setShowGenModal(true)}
                className="aspect-video rounded-3xl border border-dashed border-zinc-800 flex flex-col items-center justify-center gap-3 text-zinc-600 hover:border-indigo-500/40 hover:text-indigo-400 hover:bg-indigo-500/5 transition-all group"
              >
                <Wand2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Generate Clip</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Viewport */}
        <section className="flex flex-col bg-zinc-950 p-6 lg:p-8">
          <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-[2.5rem] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] relative overflow-hidden flex items-center justify-center">
            {currentAsset ? (
              <video 
                ref={videoRef}
                src={currentAsset.url} 
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-6 text-center">
                <div className="w-20 h-20 bg-zinc-950 rounded-[2rem] border border-zinc-800 flex items-center justify-center shadow-inner relative group cursor-pointer" onClick={() => setShowGenModal(true)}>
                  <Sparkles className="w-10 h-10 text-indigo-400 group-hover:scale-110 transition-transform" />
                  <div className="absolute inset-0 bg-indigo-500/5 rounded-[2rem] animate-pulse pointer-events-none" />
                </div>
                <div className="space-y-2 px-4 max-w-xs">
                  <p className="text-xl font-bold text-zinc-100 tracking-tight">Studio View_01</p>
                  <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-widest leading-relaxed">Direct your vision with AI. Add assets or generate a new scene.</p>
                </div>
                <button 
                  onClick={() => setShowGenModal(true)}
                  className="mt-2 px-8 py-3 bg-zinc-950 border border-zinc-800 hover:border-indigo-500/40 text-zinc-400 hover:text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full transition-all"
                >
                  Neural Forge Engine
                </button>
              </div>
            )}

            {/* Viewport HUD */}
            <div className="absolute top-6 left-6 flex gap-3">
               <span className="px-3 py-1 bg-zinc-950/60 backdrop-blur-xl border border-zinc-800 rounded-full text-[9px] font-mono font-bold text-zinc-500 uppercase">1080P | MASTER_LUT</span>
               <div className="flex items-center gap-2 px-3 py-1 bg-zinc-950/60 backdrop-blur-xl border border-zinc-800 rounded-full">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
                  <span className="text-[9px] font-bold text-zinc-400 tracking-widest">LIVE</span>
               </div>
            </div>
          </div>
          
          {/* Playback Controls */}
          <div className="h-24 flex items-center justify-center gap-12">
            <button className="text-zinc-600 hover:text-white transition-colors group">
              <SkipBack className="w-6 h-6 group-active:scale-90 transition-transform" />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-16 h-16 bg-white text-black rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-2xl shadow-white/5"
            >
              {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
            </button>
            <button className="text-zinc-600 hover:text-white transition-colors group">
              <SkipForward className="w-6 h-6 group-active:scale-90 transition-transform" />
            </button>
          </div>
        </section>

        {/* Effects Panel */}
        <aside className="hidden lg:flex flex-col border-l border-zinc-900 bg-zinc-950">
          <div className="p-5 border-b border-zinc-900">
            <span className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em]">Inspector</span>
          </div>
          {currentClip ? (
            <div className="flex-1 overflow-y-auto p-6 space-y-10">
              <div className="space-y-4">
                <span className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">Global Transform</span>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-600 font-black uppercase tracking-tighter">Scale_X</label>
                    <input type="text" value="1.00" readOnly className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] font-mono text-indigo-400 focus:outline-none" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] text-zinc-600 font-black uppercase tracking-tighter">Rotation</label>
                    <input type="text" value="0.0Â°" readOnly className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] font-mono text-zinc-400 focus:outline-none" />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <span className="text-[10px] font-black text-zinc-700 uppercase tracking-widest">Atmospheric_FX</span>
                <div className="space-y-6">
                  <EffectSlider label="Temperature" value={40} />
                  <EffectSlider label="Cinematic Bloom" value={15} />
                  <EffectSlider label="Neural Grain" value={10} />
                </div>
              </div>

              <button 
                onClick={() => removeClip(currentClip.id)}
                className="w-full py-3.5 mt-4 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-red-400 bg-red-400/5 border border-red-400/10 rounded-2xl hover:bg-red-400/10 transition-all opacity-60 hover:opacity-100"
              >
                <Trash2 className="w-4 h-4" />
                Dispose Segment
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-6 opacity-30">
               <div className="p-5 bg-zinc-900 rounded-[2rem] border border-zinc-800">
                  <Layers className="w-8 h-8 text-zinc-500" />
               </div>
               <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 leading-relaxed px-4">Select a timeline segment to modify parameters</p>
            </div>
          )}
        </aside>
      </div>

      {/* Timeline */}
      <footer className="h-64 border-t border-zinc-900 bg-zinc-950 flex flex-col overflow-hidden select-none">
        <div className="h-12 border-b border-zinc-900 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-indigo-400">
               <Layers className="w-4 h-4" />
               <span className="text-[10px] font-black uppercase tracking-[0.3em]">Waveform Timeline</span>
            </div>
            <div className="h-3 w-px bg-zinc-900" />
            <span className="text-[11px] font-mono text-zinc-500 font-bold bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
              {Math.floor(currentTime / 60).toString().padStart(2, '0')}:
              {(currentTime % 60).toFixed(2).padStart(5, '0')}
            </span>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/5 border border-green-500/10 rounded-full">
               <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
               <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">Auto Sync v4</span>
            </div>
          </div>
        </div>
        
        <div className="flex-1 min-h-0 relative overflow-x-auto overflow-y-hidden timeline-bg flex">
          {/* Tracks Labels */}
          <div className="w-14 border-r border-zinc-900 bg-zinc-950 shrink-0 flex flex-col pt-5 space-y-2">
            {[1, 2, 3].map(t => (
              <div key={t} className="h-12 flex items-center justify-center opacity-20 hover:opacity-100 transition-opacity cursor-crosshair">
                {t === 1 ? <Video className="w-3.5 h-3.5" /> : t === 2 ? <ImageIcon className="w-3.5 h-3.5" /> : <Music className="w-3.5 h-3.5" />}
              </div>
            ))}
          </div>

          {/* Timeline Content */}
          <div className="flex-1 min-w-[2000px] relative p-5 space-y-2">
            {[1, 2, 3].map(track => (
              <div key={track} className="h-12 w-full bg-zinc-900/20 rounded-2xl border border-dashed border-zinc-900 relative">
                {track === 1 && project.clips.map(clip => {
                  const asset = project.assets.find(a => a.id === clip.assetId);
                  return (
                    <motion.div 
                      key={clip.id}
                      layoutId={clip.id}
                      className={`absolute h-full rounded-2xl border flex items-center px-4 gap-3 cursor-pointer transition-all ${
                        currentClip?.id === clip.id ? 'bg-indigo-500/20 border-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.2)]' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                      }`}
                      style={{ 
                        left: clip.position * 40, 
                        width: clip.duration * 40 
                      }}
                      onClick={() => setCurrentTime(clip.position)}
                    >
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full shrink-0" />
                      <span className="text-[10px] font-black uppercase tracking-tight text-zinc-300 truncate">{asset?.name}</span>
                    </motion.div>
                  );
                })}
              </div>
            ))}
            
            {/* Playhead */}
            <div 
              className="absolute top-0 bottom-0 w-px bg-red-400 z-50 pointer-events-none transition-all duration-100 ease-linear shadow-[0_0_10px_rgba(248,113,113,0.5)]"
              style={{ left: (currentTime * 40) + 54 }}
            >
              <div className="w-3 h-3 bg-red-400 rounded-full -translate-x-1/2 -translate-y-1/2 shadow-xl shadow-red-400/20" />
              <div className="absolute top-0 -translate-x-1/2 mt-[-24px] bg-red-400 px-2 py-0.5 rounded text-[9px] font-mono font-black text-white shadow-lg">
                {(currentTime).toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Generation Modal */}
      <AnimatePresence>
        {showGenModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4">
            <motion.div 
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-800 p-10 rounded-[2.5rem] max-w-lg w-full shadow-2xl space-y-8 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
                 <Wand2 className="w-48 h-48" />
              </div>

              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 shadow-inner">
                      <Wand2 className="w-6 h-6 text-indigo-400" />
                   </div>
                   <div className="space-y-0.5">
                      <h3 className="text-2xl font-bold text-white tracking-tight">Neural Forge</h3>
                      <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500">Video Generation Engine v4.0</p>
                   </div>
                </div>
                <button onClick={() => setShowGenModal(false)} className="p-2 hover:bg-zinc-800 rounded-xl transition-all">
                  <X className="w-5 h-5 text-zinc-600" />
                </button>
              </div>

              <div className="space-y-4 relative z-10">
                <p className="text-[10px] text-zinc-600 leading-relaxed uppercase font-black tracking-widest">Atmospheric Scene Directive</p>
                <textarea 
                  value={prompt}
                  autoFocus
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. A slow-motion cinematic drone shot of Icelandic basalt columns in the fog, 8k resolution, photorealistic..."
                  className="w-full h-40 bg-zinc-950 border border-zinc-800 rounded-3xl p-6 text-sm text-zinc-300 focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 outline-none resize-none transition-all shadow-inner font-medium placeholder:text-zinc-700"
                />
              </div>

              <div className="flex gap-4 relative z-10">
                <button 
                  disabled={isGenerating || !prompt}
                  onClick={handleGenerate}
                  className={`flex-1 py-5 rounded-[1.5rem] font-black text-[11px] uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all ${
                    isGenerating ? 'bg-indigo-900/40 text-indigo-400 cursor-not-allowed border border-indigo-500/20' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-2xl shadow-indigo-600/30 active:scale-[0.98]'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Rendering Neural Sequence...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Ignite Generation
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-center justify-center gap-2 pt-2 opacity-50 relative z-10">
                 <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                 <p className="text-[9px] text-zinc-500 font-black uppercase tracking-[0.2em]">Compute latency: ~12.4s</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function EffectSlider({ label, value }: { label: string, value: number }) {
  return (
    <div className="space-y-3 group cursor-pointer">
      <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-tight">
        <span className="text-zinc-600 group-hover:text-zinc-300 transition-colors">{label}</span>
        <span className="text-indigo-400 font-mono tracking-tighter">{value}%</span>
      </div>
      <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800/50 p-[1px]">
        <div className="h-full bg-indigo-500 transition-all duration-700 shadow-[0_0_10px_rgba(99,102,241,0.5)] rounded-full" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function LibraryView() {
  const [renderQueue, setRenderQueue] = useState([
    { id: '1', name: 'Desert Mirage', progress: 45, status: 'rendering' },
    { id: '2', name: 'Cyber City 2077', progress: 100, status: 'completed' },
    { id: '3', name: 'Ambient Flow', progress: 0, status: 'waiting' },
  ]);

  const templates = [
    { title: "Cyber-Noir Intro", style: "Neon/Dark", duration: "15s" },
    { title: "Ethereal Landscape", style: "Dreamy/Nature", duration: "30s" },
    { title: "Product cinematic", style: "Clean/Modern", duration: "10s" }
  ];

  return (
    <div className="flex-1 p-10 overflow-y-auto bg-zinc-950">
      <div className="max-w-6xl mx-auto space-y-10">
        <header className="flex items-center justify-between pb-8 border-b border-zinc-900">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/20">
              <Library className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white tracking-tight">Studio Archive</h2>
              <p className="text-[10px] text-zinc-500 font-black uppercase tracking-[0.3em]">Managed Projects & Batch Exports</p>
            </div>
          </div>
          <button className="px-8 py-4 bg-indigo-600 text-white rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-indigo-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
            Initiate Project
          </button>
        </header>

        {/* Bento Layout */}
        <div className="grid grid-cols-12 gap-6 pb-20">
          
          {/* Recent Projects */}
          <div className="col-span-12 lg:col-span-8 bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Active Sequences</span>
              <button className="text-[10px] font-bold text-indigo-400">View All</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map(p => (
                <div key={p} className="group bg-zinc-950 rounded-3xl border border-zinc-800/50 overflow-hidden hover:border-indigo-500/30 transition-all cursor-pointer">
                  <div className="aspect-video bg-zinc-900 relative overflow-hidden">
                     <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                        <button className="p-4 bg-white text-black rounded-full shadow-2xl"><Play className="w-5 h-5 fill-current" /></button>
                     </div>
                  </div>
                  <div className="p-6 space-y-1 bg-zinc-950">
                    <h3 className="font-bold text-zinc-200 tracking-tight">Untitled Sequence_{p}.proj</h3>
                    <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">Updated 4h ago</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Render Queue (Bento Card) */}
          <div className="col-span-12 lg:col-span-4 bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] space-y-6">
            <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Batch Render</span>
            <div className="space-y-4">
              {renderQueue.map(item => (
                <div key={item.id} className="bg-zinc-950 border border-zinc-800/80 p-5 rounded-2xl space-y-4 shadow-sm">
                   <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-bold text-zinc-300 truncate w-32">{item.name}</p>
                        <p className={`text-[8px] uppercase font-black tracking-widest ${item.status === 'completed' ? 'text-indigo-400' : 'text-zinc-600'}`}>{item.status}</p>
                      </div>
                      {item.status === 'completed' && <div className="w-2 h-2 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]" />}
                   </div>
                   <div className="space-y-2.5">
                      <div className="flex justify-between text-[9px] font-mono text-zinc-600 font-bold uppercase">
                         <span>CPU_LOAD</span>
                         <span>{item.progress}%</span>
                      </div>
                      <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                         <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${item.progress}%` }}
                          className={`h-full ${item.status === 'completed' ? 'bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]' : 'bg-indigo-400/40'}`}
                         />
                      </div>
                   </div>
                </div>
              ))}
            </div>
          </div>

          {/* Storage (Bento Card) */}
          <div className="col-span-12 lg:col-span-4 bg-gradient-to-br from-indigo-600/10 to-purple-600/10 border border-indigo-500/20 p-8 rounded-[2.5rem] flex flex-col justify-between min-h-[220px] shadow-2xl cursor-pointer hover:scale-[1.01] transition-transform">
             <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-1 block">Storage Sync</span>
                  <p className="text-3xl font-bold text-zinc-100 tabular-nums">42.8<span className="text-sm font-medium text-zinc-500 ml-1">GB</span></p>
                </div>
                <Cloud className="w-10 h-10 text-indigo-400/40" />
             </div>
             <div className="space-y-3">
                <div className="h-1.5 bg-zinc-950 rounded-full overflow-hidden">
                   <div className="h-full w-[45%] bg-indigo-500" />
                </div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">450GB AVAILABLE</p>
             </div>
          </div>

          {/* Pro Templates (Bento Card) */}
          <div className="col-span-12 lg:col-span-8 bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Neural Templates</span>
              <button className="text-[10px] font-bold text-purple-400">Unlock All</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {templates.map(t => (
                <div key={t.title} className="group bg-zinc-950 rounded-2xl border border-zinc-800/80 p-4 space-y-3 hover:border-purple-500/40 transition-all cursor-pointer">
                   <div className="aspect-[16/10] bg-zinc-900 rounded-xl relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/10 to-transparent" />
                   </div>
                   <div className="space-y-1">
                      <h4 className="text-[11px] font-bold text-zinc-300 truncate">{t.title}</h4>
                      <p className="text-[8px] text-zinc-600 font-black uppercase tracking-widest">{t.style}</p>
                   </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function SettingsView({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="flex-1 p-10 overflow-y-auto bg-zinc-950">
      <div className="max-w-4xl mx-auto space-y-16 py-10">
        <header className="space-y-2 border-b border-zinc-900 pb-10 text-center lg:text-left">
           <h2 className="text-4xl font-bold text-white tracking-tighter italic font-serif">Studio Meta</h2>
           <p className="text-[11px] text-zinc-500 uppercase tracking-[0.4em] font-black">Configure Neural Engine & Subscriptions</p>
        </header>
        
        <section className="space-y-10">
          <div className="flex flex-col gap-8 p-10 bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-indigo-500/20 rounded-[3rem] relative overflow-hidden shadow-[0_30px_60px_-12px_rgba(0,0,0,0.4)]">
            <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 blur-[120px] -mr-40 -mt-40" />
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
              <div className="space-y-3 text-center md:text-left">
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <h3 className="text-3xl font-bold text-indigo-400 tracking-tight">Studio Pro</h3>
                  <span className="px-4 py-1.5 bg-indigo-500 text-white text-[10px] font-black rounded-full tracking-[0.2em] shadow-2xl shadow-indigo-500/40">MASTER ACCESS</span>
                </div>
                <p className="text-[13px] text-zinc-400 font-bold uppercase tracking-tight max-w-sm">Active Subscription: includes unlimited 4K neural generation and SOUNDPULSEâ„¢ AI sync.</p>
              </div>
              <div className="flex flex-col items-center md:items-end gap-3 shrink-0">
                 <p className="text-4xl font-bold text-white tracking-tighter">$29<span className="text-sm font-black text-zinc-600 ml-1">/MO</span></p>
                 <button className="px-8 py-3 bg-zinc-950 border border-zinc-800 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-zinc-900 transition-all text-zinc-400 hover:text-white">Billing Settings</button>
              </div>
            </div>
          </div>
          
          <div className="grid gap-4 max-w-2xl mx-auto md:mx-0">
             <SettingsRow icon={<User />} title="Global Identity" description="Manage studio profile details" />
             <SettingsRow icon={<Cloud />} title="Storage Node" description="1.2GB OF 100GB PERSISTED" />
             <SettingsRow icon={<Layers />} title="Neural Presets" description="DEFAULT RENDER RESOLUTION: 1080P" />
             <SettingsRow icon={<HelpCircle />} title="Technical Core" description="ACCESS SUPPORT DOCUMENTATION" />
             <div className="pt-10">
                <SettingsRow 
                  icon={<LogOut />} 
                  title="Force Signout" 
                  description="TERMINATE CURRENT SESSION" 
                  destructive 
                  onClick={onLogout}
                />
             </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function SettingsRow({ icon, title, description, destructive, onClick }: { icon: React.ReactNode, title: string, description: string, destructive?: boolean, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className="flex items-center justify-between p-6 bg-zinc-900 border border-zinc-800 rounded-3xl group cursor-pointer hover:border-indigo-500/30 transition-all hover:bg-zinc-900/80 shadow-sm"
    >
      <div className="flex items-center gap-6">
         <div className={`p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800 ${destructive ? 'text-red-400 group-hover:bg-red-400/10' : 'text-zinc-500 group-hover:text-indigo-400 group-hover:bg-indigo-500/10'} transition-all`}>
           {icon}
         </div>
         <div>
            <p className={`text-[13px] font-bold tracking-tight ${destructive ? 'text-red-400' : 'text-zinc-100'} group-hover:text-white transition-colors`}>{title}</p>
            <p className="text-[9px] text-zinc-600 font-black uppercase tracking-[0.1em] group-hover:text-zinc-500 transition-colors mt-0.5">{description}</p>
         </div>
      </div>
      <ChevronRight className={`w-4 h-4 transition-all transform group-hover:translate-x-1 ${destructive ? 'text-red-600' : 'text-zinc-800 group-hover:text-indigo-500'}`} />
    </div>
  );
}
