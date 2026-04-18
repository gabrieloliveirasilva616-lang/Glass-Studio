import React, { useState, useEffect } from "react";
import { getGlassStyles, GlassConfig } from "./lib/utils/glassmorphism";
import { gerarUI, reverseUI, explainDesign, calculateQualityScore } from "./services/ai";
import { auth, login, logout, db, saveProject, deleteProject } from "./services/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { 
  collection, 
  addDoc, 
  query, 
  onSnapshot, 
  serverTimestamp, 
  updateDoc, 
  doc, 
  deleteDoc,
  orderBy
} from "firebase/firestore";
import { 
  Settings2, 
  Code, 
  Sparkles, 
  Save, 
  Layers, 
  Moon, 
  Sun,
  Layout,
  Terminal,
  ChevronRight,
  User as UserIcon,
  History,
  Lock,
  Globe,
  Trash2,
  LogOut,
  CheckCircle2,
  Zap,
  Box,
  Cpu,
  Image as ImageIcon,
  Lightbulb,
  Award,
  Info,
  FileSearch
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { NeuSlider } from "./components/ui/NeuControls";
import { NeuButton } from "./components/ui/NeuPrimitives";

interface SavedProject extends GlassConfig {
  id: string;
  name: string;
  isPublic: boolean;
  userId: string;
  size: number;
}

const DEFAULT_CONFIG: GlassConfig & { size: number } = {
  blur: 20,
  transparency: 0.1,
  borderOpacity: 0.15,
  borderRadius: 32,
  tintColor: "#ffffff",
  tintOpacity: 0.05,
  size: 320,
};

const PRESETS = [
  { 
    name: "Apple Glass", 
    config: { blur: 30, transparency: 0.05, borderOpacity: 0.2, borderRadius: 24, tintColor: "#ffffff", tintOpacity: 0.1, size: 320 } 
  },
  { 
    name: "Win Acrylic", 
    config: { blur: 15, transparency: 0.15, borderOpacity: 0.1, borderRadius: 8, tintColor: "#ffffff", tintOpacity: 0.05, size: 320 } 
  },
  { 
    name: "Cyberpunk", 
    config: { blur: 20, transparency: 0.1, borderOpacity: 0.5, borderRadius: 0, tintColor: "#f000ff", tintOpacity: 0.2, size: 320 } 
  },
  { 
    name: "Neo Gold", 
    config: { blur: 40, transparency: 0.02, borderOpacity: 0.4, borderRadius: 48, tintColor: "#ffcc00", tintOpacity: 0.1, size: 320 } 
  }
];

export default function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [projectName, setProjectName] = useState("Glass Project");
  const [isPublic, setIsPublic] = useState(false);
  
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "success">("idle");

  const [aiPrompt, setAiPrompt] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isReverseLoading, setIsReverseLoading] = useState(false);
  const [designExplanation, setDesignExplanation] = useState("");
  const [isExplaining, setIsExplaining] = useState(false);
  const [lighting, setLighting] = useState({ x: 50, y: 50, intensity: 0.5 });
  const [codeLanguage, setCodeLanguage] = useState<"CSS" | "React" | "JSON">("CSS");
  const [showGuide, setShowGuide] = useState(false);
  const [academyTab, setAcademyTab] = useState(0);

  // Auth Listener
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) setProjects([]);
    });
  }, []);

  // Fetch Projects Listener
  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "users", user.uid, "projects"),
      orderBy("updatedAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as SavedProject[];
      setProjects(projs);
    });
    return () => unsubscribe();
  }, [user]);

  const handleSaveProject = async () => {
    if (!user) {
      alert("Please login to save your work.");
      return;
    }
    setSaveStatus("saving");
    try {
      const existing = projects.find(p => p.name === projectName);
      await saveProject(user.uid, projectName, config, isPublic, existing?.id);
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (error) {
      console.error("Save error:", error);
      setSaveStatus("idle");
    }
  };

  const handleLoadProject = (p: SavedProject) => {
    setConfig({
      blur: p.blur || DEFAULT_CONFIG.blur,
      transparency: p.transparency || DEFAULT_CONFIG.transparency,
      borderOpacity: p.borderOpacity || DEFAULT_CONFIG.borderOpacity,
      borderRadius: p.borderRadius || DEFAULT_CONFIG.borderRadius,
      tintColor: p.tintColor || DEFAULT_CONFIG.tintColor,
      tintOpacity: p.tintOpacity || DEFAULT_CONFIG.tintOpacity,
      size: p.size || DEFAULT_CONFIG.size,
    });
    setProjectName(p.name);
    setIsPublic(p.isPublic);
  };

  const glassStyles = getGlassStyles(config);

  const handleAiSuggest = async (overridePrompt?: string) => {
    const prompt = overridePrompt || aiPrompt;
    if (!prompt || isAiLoading) return;
    
    setIsAiLoading(true);
    setDesignExplanation("");
    try {
      const suggestion = await gerarUI(prompt);
      if (suggestion) {
        setConfig(prev => ({ 
          ...prev, 
          ...suggestion,
          // Fallbacks for optional fields
          blur: suggestion.blur ?? prev.blur,
          transparency: suggestion.transparency ?? prev.transparency,
          borderRadius: suggestion.borderRadius ?? prev.borderRadius,
          tintColor: suggestion.tintColor ?? prev.tintColor,
          tintOpacity: suggestion.tintOpacity ?? prev.tintOpacity
        }));
        if (suggestion.explanation) setDesignExplanation(suggestion.explanation);
      }
    } catch (e) {
      console.error("Design Synthesis Error:", e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAI = async () => {
    // Implementação da função específica solicitada
    await handleAiSuggest("botão fintech moderno");
  };

  const handleReverseUI = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsReverseLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        const suggestion = await reverseUI(base64, file.type);
        if (suggestion.tintColor) {
          setConfig((prev: any) => ({ ...prev, ...suggestion }));
          if (suggestion.explanation) setDesignExplanation(suggestion.explanation);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsReverseLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExplainDesign = async () => {
    setIsExplaining(true);
    try {
      const explanation = await explainDesign(config);
      setDesignExplanation(explanation);
    } catch (err) {
      console.error(err);
    } finally {
      setIsExplaining(false);
    }
  };

  const quality = calculateQualityScore(config);

  const cssCode = `
.vitreous-glass {
  background: ${glassStyles.backgroundColor};
  backdrop-filter: ${glassStyles.backdropFilter};
  -webkit-backdrop-filter: ${glassStyles.WebkitBackdropFilter};
  border: ${glassStyles.border};
  border-radius: ${glassStyles.borderRadius};
  box-shadow: ${glassStyles.boxShadow};
}
  `.trim();

  const reactCode = `
const GlassCard = () => (
  <div style={{
    background: "${glassStyles.backgroundColor}",
    backdropFilter: "${glassStyles.backdropFilter}",
    WebkitBackdropFilter: "${glassStyles.WebkitBackdropFilter}",
    border: "${glassStyles.border}",
    borderRadius: "${glassStyles.borderRadius}",
    boxShadow: "${glassStyles.boxShadow}",
    width: "100%",
    height: "100%",
    padding: "2rem"
  }}>
    <h1 style={{ color: "white" }}>Glass Studio</h1>
  </div>
);
  `.trim();

  const activeCode = codeLanguage === "CSS" ? cssCode : codeLanguage === "React" ? reactCode : JSON.stringify(config, null, 2);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#0D0D0D] text-white">
      {/* Aurora Background */}
      <div className="aurora-container">
        <div className="aurora-blob blob-purple" />
        <div className="aurora-blob blob-cyan" />
        <div className="aurora-blob blob-orange" />
      </div>

      <header className="h-[80px] px-10 flex items-center justify-between z-20 shrink-0 border-b border-white/5 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl glass-card flex items-center justify-center text-[var(--accent-cyan)]">
            <Layout size={20} />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight">Glass Studio</h1>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button 
            onClick={() => setShowGuide(true)} 
            className="px-5 py-2 rounded-full font-black text-[10px] tracking-widest uppercase glass-card bg-white/5 hover:bg-white/10 transition-all"
          >
            Academy
          </button>
          
          {user ? (
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full border border-white/20 p-0.5 overflow-hidden">
                <img src={user.photoURL || ""} alt="User" className="w-full h-full rounded-full object-cover" />
              </div>
              <button onClick={logout} className="p-2 opacity-50 hover:opacity-100 hover:text-red-400 transition-all"><LogOut size={20} /></button>
            </div>
          ) : (
            <button 
              onClick={() => login()}
              className="px-6 py-2 rounded-full glass-card text-xs font-black uppercase tracking-widest hover:border-[var(--accent-cyan)] transition-all"
            >
              Connect
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-[300px_1fr_300px] gap-6 p-6 overflow-hidden">
        {/* Left: Designer */}
        <aside className="glass-card rounded-3xl p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar md:block hidden">
          <div className="space-y-1 mb-6">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#06b6d4]">Studio Controls</h3>
          </div>
          
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-bold uppercase tracking-widest text-white/30">Active Project</label>
              <input 
                type="text" 
                value={projectName} 
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs focus:ring-1 ring-cyan-500/30 outline-none"
              />
            </div>

            <div className="space-y-4">
              <div className="flex gap-4">
                <input 
                  type="color" 
                  value={config.tintColor} 
                  onChange={(e) => setConfig({ ...config, tintColor: e.target.value })}
                  className="w-8 h-8 rounded-lg bg-transparent cursor-pointer border border-white/10"
                />
                <div className="flex-1 glass-inset rounded-lg flex items-center px-4 font-mono text-[10px] tracking-widest text-white/50">
                  {config.tintColor.toUpperCase()}
                </div>
              </div>

              <NeuSlider label="Blur Level" value={config.blur} min={0} max={64} step={1} onChange={(v: any) => setConfig({...config, blur: v})} />
              <NeuSlider label="Transparency" value={config.tintOpacity} min={0} max={0.4} step={0.01} onChange={(v: any) => setConfig({...config, tintOpacity: v})} unit="" />
              <NeuSlider label="Edge Glow" value={config.borderOpacity} min={0} max={0.6} step={0.01} onChange={(v: any) => setConfig({...config, borderOpacity: v})} unit="" />
              <NeuSlider label="Rounding" value={config.borderRadius} min={0} max={100} step={1} onChange={(v: any) => setConfig({...config, borderRadius: v})} />
              <NeuSlider label="Scale" value={config.size} min={100} max={500} step={1} onChange={(v: any) => setConfig({...config, size: v})} />
            </div>
            
            <div className="pt-4 border-t border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-widest opacity-50">Style Presets</label>
                <Sparkles size={12} className="opacity-30 text-[var(--accent-purple)]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map(p => (
                  <button 
                    key={p.name}
                    onClick={() => setConfig(p.config as any)}
                    className="py-2 px-3 glass-card text-[9px] font-black uppercase tracking-widest hover:border-[var(--accent-purple)]/50 transition-all text-center"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-widest opacity-50">Light Position</label>
                <div className="p-1.5 glass-inset rounded-lg"><Lightbulb size={12} className="opacity-40" /></div>
              </div>
              <NeuSlider label="Light X" value={lighting.x} min={0} max={100} step={1} onChange={(v: any) => setLighting({...lighting, x: v})} />
              <NeuSlider label="Light Y" value={lighting.y} min={0} max={100} step={1} onChange={(v: any) => setLighting({...lighting, y: v})} />
            </div>
          </div>

          <div className="mt-auto space-y-4 pt-4 border-t border-white/5">
            <button 
              onClick={handleSaveProject}
              className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all ${saveStatus === "success" ? "bg-green-500 text-white" : "glass-card hover:bg-white/5"}`}
            >
              {saveStatus === "saving" ? "Saving..." : saveStatus === "success" ? "Saved" : "Save Project"}
            </button>
          </div>
        </aside>

        {/* Center: Stage */}
        <section className="flex flex-col gap-4 relative">
          {/* Design Audit Status Bar */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between px-6 py-3 glass-card rounded-2xl border-white/5"
          >
            <div className="flex items-center gap-3">
              <Award size={14} className={quality.score > 80 ? "text-yellow-400" : "text-white/40"} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Technical Audit</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-[8px] font-bold opacity-30 uppercase tracking-[.2em]">{quality.feedback}</span>
              <div className="flex items-center gap-2 px-3 py-1 glass-inset rounded-lg">
                <span className="text-[10px] font-black">{quality.score}</span>
                <span className="text-[8px] font-bold opacity-20">SCORE</span>
              </div>
            </div>
          </motion.div>

          <div className="flex-1 glass-inset rounded-[32px] flex items-center justify-center relative group overflow-hidden bg-black/40">
            {/* Dynamic Lighting Background */}
            <motion.div 
              className="absolute w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none z-0"
              animate={{ 
                left: `${lighting.x}%`, 
                top: `${lighting.y}%`,
                background: `radial-gradient(circle, ${config.tintColor} 0%, transparent 70%)`,
                opacity: 0.2
              }}
              transition={{ type: "spring", damping: 30 }}
            />

            <div className="absolute top-8 flex items-center gap-2 opacity-30 z-10 font-bold text-[10px] uppercase tracking-wider">
               Preview Area
            </div>

            <motion.div 
              style={glassStyles}
              animate={{ 
                width: config.size,
                height: config.size,
                ...glassStyles
              }}
              className="flex flex-col items-center justify-center p-12 text-center group/card"
            >
               <motion.div 
                 initial={{ opacity: 0.5 }}
                 whileHover={{ opacity: 1, scale: 1.05 }}
                 className="space-y-4"
               >
                  <Box size={48} className="mx-auto text-white/80 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" />
                  <div className="space-y-1">
                    <h2 className="text-xl font-black tracking-tighter uppercase italic">Glass Studio v1.0</h2>
                    <p className="text-[10px] opacity-40 font-bold tracking-[0.2em] max-w-[160px] mx-auto uppercase">Advanced Material System for Web Experiences</p>
                  </div>
               </motion.div>
            </motion.div>
          </div>

          <div className="h-[240px] glass-card rounded-[32px] p-6 flex flex-col shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
              <div className="flex gap-6">
                {["CSS", "React", "JSON"].map(lang => (
                  <button 
                    key={lang} 
                    onClick={() => setCodeLanguage(lang as any)}
                    className={`text-[10px] font-black uppercase tracking-widest transition-all ${codeLanguage === lang ? "text-[var(--accent-cyan)] scale-110" : "opacity-30 hover:opacity-100"}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full glass-inset border-white/5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Figma Inspect Ready</span>
              </div>
            </div>
            <div className="flex-1 overflow-auto custom-scrollbar">
              <pre className="text-[11px] font-mono text-cyan-400/70 leading-relaxed whitespace-pre-wrap">
                <code>{activeCode}</code>
              </pre>
            </div>
          </div>
        </section>

        {/* Right: Hub */}
        <aside className="glass-card rounded-3xl p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
          <div className="space-y-6">
            <div className="space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white/40">AI Generator</h3>
            </div>
            <div className="space-y-4">
              <div className="relative">
                <textarea 
                  placeholder="Describe the style: 'Clean frost glass', 'Modern dark card', 'Premium crystal'..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value.slice(0, 280))}
                  maxLength={280}
                  className="w-full h-[120px] p-4 pb-10 rounded-xl glass-inset bg-transparent outline-none resize-none text-[13px] font-medium leading-relaxed border-none focus:ring-1 ring-white/10 transition-all placeholder:opacity-20 text-white/80"
                />
                <div className="absolute bottom-3 right-4 text-[10px] font-mono opacity-20">
                  {aiPrompt.length}/280
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleAiSuggest()} 
                  disabled={isAiLoading || isReverseLoading}
                  className="flex-1 py-3 glass-card bg-white/5 hover:bg-white/10 text-[11px] font-bold uppercase tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {isAiLoading ? "Analysing..." : "Generate Style"}
                </button>
                <div className="relative">
                  <input 
                    type="file" 
                    id="reverse-ui-input" 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleReverseUI}
                  />
                  <button 
                    onClick={() => document.getElementById('reverse-ui-input')?.click()}
                    disabled={isReverseLoading || isAiLoading}
                    className="px-4 py-3 glass-card bg-cyan-500/10 hover:bg-cyan-500/30 text-[10px] font-black uppercase tracking-widest transition-all border-cyan-500/20 disabled:opacity-30"
                    title="Reverse UI (Image to Design)"
                  >
                    {isReverseLoading ? <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" /> : <ImageIcon size={16} />}
                  </button>
                </div>
                <button 
                  onClick={handleAI}
                  disabled={isAiLoading || isReverseLoading}
                  className="px-4 py-3 glass-card bg-orange-500/10 hover:bg-orange-500/20 text-[10px] font-black uppercase tracking-widest transition-all border-orange-500/20 disabled:opacity-30"
                  title="Quick Fintech Style"
                >
                   FT
                </button>
              </div>
            </div>

            {/* Design Explanation */}
            <div className="space-y-4 pt-4 border-t border-white/5">
               <button 
                onClick={handleExplainDesign}
                disabled={isExplaining || isAiLoading || isReverseLoading}
                className="w-full py-3 glass-card flex items-center justify-center gap-3 text-[10px] font-bold uppercase tracking-wider opacity-60 hover:opacity-100 transition-all disabled:opacity-20"
               >
                 {isExplaining ? <Sparkles size={14} className="animate-spin" /> : <Info size={14} />}
                 Explain Design
               </button>
               
               <AnimatePresence>
                 {(designExplanation || isAiLoading || isReverseLoading) && (
                   <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="glass-inset rounded-xl p-4 overflow-hidden"
                   >
                     <p className="text-[11px] leading-relaxed opacity-50 font-medium">
                       {isExplaining ? "Analyzing..." : designExplanation || "AI analysis ready."}
                     </p>
                   </motion.div>
                 )}
               </AnimatePresence>
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-6">
            <div className="flex items-center justify-between">
               <h3 className="text-xs font-bold uppercase tracking-wider text-white/40">Saved Projects</h3>
               <History size={14} className="opacity-20" />
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
              {projects.length === 0 ? (
                 <div className="h-32 flex items-center justify-center glass-inset rounded-2xl opacity-20">
                    <span className="text-[9px] font-black uppercase tracking-widest">Memory Clear</span>
                 </div>
              ) : (
                projects.map(p => (
                  <div 
                    key={p.id} 
                    className="p-4 rounded-2xl glass-card border-white/5 flex items-center justify-between group cursor-pointer hover:border-[var(--accent-cyan)]/30 transition-all"
                    onClick={() => handleLoadProject(p)}
                  >
                    <div className="min-w-0 pr-2">
                       <p className="font-black text-[10px] uppercase tracking-wider truncate">{p.name}</p>
                       <span className="text-[8px] opacity-30 font-bold uppercase tracking-widest">v{p.id.substring(0,4)}</span>
                    </div>
                    <button onClick={async (e) => { e.stopPropagation(); if (confirm("Excluir projeto?")) await deleteProject(user!.uid, p.id); }} className="opacity-0 group-hover:opacity-60 hover:text-red-400 transition-all">
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </main>

      {/* Academy Overlay */}
      <AnimatePresence>
        {showGuide && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGuide(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-4xl glass-card rounded-[48px] p-12 overflow-hidden flex flex-col md:flex-row gap-12 border-white/20 shadow-[0_0_100px_rgba(0,0,0,0.5)]"
            >
              <div className="w-full md:w-72 shrink-0 space-y-8">
                <div>
                  <h2 className="text-3xl font-black italic tracking-tighter text-[var(--accent-cyan)]">Glass Academy</h2>
                  <p className="text-[10px] font-black opacity-30 uppercase tracking-[0.4em]">Style Protocol v1.0</p>
                </div>

                <div className="space-y-4">
                  {[
                    { t: "Glass Materials", i: "✨" },
                    { t: "Aurora Physics", i: "🌊" },
                    { t: "Deep Contrast", i: "🌌" },
                    { t: "Intelligent Borders", i: "⚡" },
                    { t: "Information Layering", i: "💎" }
                  ].map((tab, i) => (
                    <button
                      key={tab.t}
                      onClick={() => setAcademyTab(i)}
                      className={`w-full text-left px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${academyTab === i ? "glass-card bg-[var(--accent-cyan)] text-black" : "opacity-40 hover:opacity-100 hover:bg-white/5"}`}
                    >
                      {tab.i} {tab.t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 min-h-[450px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={academyTab}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    className="h-full flex flex-col justify-center"
                  >
                     {academyTab === 0 && (
                        <div className="space-y-6">
                           <h3 className="text-4xl font-black italic tracking-tighter">Glass Materials</h3>
                           <p className="text-sm opacity-60 leading-relaxed font-medium">O Glassmorphism moderno utiliza transparência seletiva e Backdrop Blur para separar camadas sem sombras sólidas. Isso cria uma sensação de leveza e sofisticação tecnológica.</p>
                           <div className="p-12 glass-inset rounded-[48px] flex justify-center">
                              <div className="w-48 h-24 glass-card rounded-2xl flex items-center justify-center border-white/30 backdrop-blur-2xl">
                                 <span className="text-[9px] font-black tracking-[0.3em] uppercase opacity-30">Crystal Logic</span>
                              </div>
                           </div>
                        </div>
                     )}
                     {academyTab === 1 && (
                        <div className="space-y-6">
                           <h3 className="text-4xl font-black italic tracking-tighter">Aurora Physics</h3>
                           <p className="text-sm opacity-60 leading-relaxed font-medium">Elementos "vivos" atrás do vidro. Use gradientes orgânicos em movimento para dar alma ao design. A luz deve parecer fluida, nunca estática.</p>
                           <div className="p-8 glass-inset rounded-[48px] relative overflow-hidden h-40">
                              <div className="absolute top-0 left-0 w-24 h-24 bg-[var(--accent-purple)] blur-3xl opacity-50 animate-pulse" />
                              <div className="absolute bottom-0 right-0 w-24 h-24 bg-[var(--accent-cyan)] blur-3xl opacity-50 animate-pulse" />
                              <div className="relative z-10 w-full h-full flex items-center justify-center">
                                 <span className="text-[10px] font-bold uppercase tracking-[0.5em]">Organic Light</span>
                              </div>
                           </div>
                        </div>
                     )}
                     {academyTab === 2 && (
                        <div className="space-y-6">
                           <h3 className="text-4xl font-black italic tracking-tighter">Deep Contrast</h3>
                           <p className="text-sm opacity-60 leading-relaxed font-medium">O Dark Mode profundo (#0D0D0D) serve como tela perfeita para cores neon. O contraste extremo garante legibilidade e foca a atenção no que realmente importa.</p>
                           <div className="grid grid-cols-3 gap-4">
                              <div className="h-20 rounded-2xl bg-[#0D0D0D] border border-white/5 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-[var(--accent-cyan)] shadow-[0_0_10px_var(--accent-cyan)]" /></div>
                              <div className="h-20 rounded-2xl bg-[#0D0D0D] border border-white/5 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-[var(--accent-purple)] shadow-[0_0_10px_var(--accent-purple)]" /></div>
                              <div className="h-20 rounded-2xl bg-[#0D0D0D] border border-white/5 flex items-center justify-center"><div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(255,165,0,1)]" /></div>
                           </div>
                        </div>
                     )}
                     {academyTab === 3 && (
                        <div className="space-y-6">
                           <h3 className="text-4xl font-black italic tracking-tighter">Intelligent Borders</h3>
                           <p className="text-sm opacity-60 leading-relaxed font-medium">Bordas não são apenas limites, são condutores de luz. Use variações de opacidade na borda para simular refração de luz em superfícies vítreas.</p>
                           <div className="p-10 glass-inset rounded-[48px] flex justify-center">
                              <div className="w-full h-20 glass-card rounded-xl border-white/40 shadow-[0_0_20px_rgba(255,255,255,0.1)] flex items-center justify-center">
                                 <span className="text-[10px] font-black tracking-widest uppercase">Glow React</span>
                              </div>
                           </div>
                        </div>
                     )}
                     {academyTab === 4 && (
                        <div className="space-y-6">
                           <h3 className="text-4xl font-black italic tracking-tighter">Information Layering</h3>
                           <p className="text-sm opacity-60 leading-relaxed font-medium">A hierarquia visual é definida pelo Z-index e pela intensidade do blur. Elementos mais próximos do usuário devem ter blur mais forte e bordas mais nítidas.</p>
                           <div className="relative h-40 flex items-center justify-center">
                              <div className="absolute w-40 h-24 glass-card -translate-x-4 -translate-y-4 opacity-30 blur-[2px]" />
                              <div className="absolute w-40 h-24 glass-card translate-x-4 translate-y-4 scale-110 z-10 shadow-2xl backdrop-blur-3xl" />
                           </div>
                        </div>
                     )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
