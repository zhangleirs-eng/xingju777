import React, { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Plus, 
  Trash2, 
  GripHorizontal, 
  Coins, 
  Fingerprint,
  RotateCcw,
  Layout,
  MousePointer2,
  Calendar,
  Clock,
  Target
} from "lucide-react";

// --- Types ---

interface Marker {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontWeight: string | number;
  color: string;
  opacity: number;
  type: 'header' | 'item-earn' | 'info' | 'settle-date' | 'update-date';
}

interface MarkerProps {
  marker: Marker;
  onUpdate: (id: string, updates: Partial<Marker>) => void;
  onDelete: (id: string) => void;
  onEdit: (marker: Marker) => void;
  key?: React.Key;
}

const DraggableMarker = ({ 
  marker, 
  onUpdate, 
  onDelete,
  onEdit,
  containerRef
}: MarkerProps & { containerRef: React.RefObject<HTMLDivElement> }) => {
  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0}
      style={{ 
        position: 'absolute',
        top: `${marker.y}%`,
        left: `${marker.x}%`,
        zIndex: 50,
        opacity: marker.opacity ?? 1,
        touchAction: 'none' // Prevent scrolling while dragging
      }}
      onDragEnd={(_, info) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        
        // Calculate movement in percentages relative to the container
        const deltaXPercent = (info.offset.x / rect.width) * 100;
        const deltaYPercent = (info.offset.y / rect.height) * 100;

        onUpdate(marker.id, { 
          x: Math.max(0, Math.min(100, marker.x + deltaXPercent)), 
          y: Math.max(0, Math.min(100, marker.y + deltaYPercent)) 
        });
      }}
      className="group cursor-grab active:cursor-grabbing select-none"
      onClick={(e) => {
        e.stopPropagation();
        onEdit(marker);
      }}
    >
      {/* Delete button on hover */}
      <button 
        onClick={(e) => {
          e.stopPropagation();
          onDelete(marker.id);
        }}
        className="absolute -top-6 -right-6 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-[60]"
      >
        <Trash2 size={12} />
      </button>

      {/* Editable Text Area */}
      <div
        style={{
          fontSize: `${marker.fontSize}px`,
          fontWeight: marker.fontWeight,
          color: marker.color,
          lineHeight: 1.1,
          fontFamily: marker.type === 'info' ? 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace' : 'inherit'
        }}
        className="px-1 rounded border-2 border-transparent hover:border-red-400/40 whitespace-nowrap active:scale-105 transition-transform"
      >
        {marker.text}
      </div>
    </motion.div>
  );
};

// --- Main Application ---

export default function App() {
  const [appBg, setAppBg] = useState<string | null>(null);
  const [markers, setMarkers] = useState<Marker[]>([]);
  const [showToolbar, setShowToolbar] = useState(true);
  const [editingMarker, setEditingMarker] = useState<Marker | null>(null);
  const appBgInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Persistence
  useEffect(() => {
    try {
      const savedState = localStorage.getItem("markerAppState_v3");
      if (savedState) {
        const parsed = JSON.parse(savedState);
        if (parsed.appBg) setAppBg(parsed.appBg);
        if (parsed.markers) {
          // If we detect legacy pixel coordinates, center them or try to convert
          const upgradedMarkers = parsed.markers.map((m: any) => ({
            ...m,
            x: m.x > 100 ? 50 : m.x, // Fallback if old data format
            y: m.y > 100 ? 50 : m.y
          }));
          setMarkers(upgradedMarkers);
        }
      }
    } catch (e) {
      console.error(e);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("markerAppState_v3", JSON.stringify({ appBg, markers }));
    } catch (e) {
      console.error(e);
    }
  }, [isLoaded, appBg, markers]);

  // Actions
  const addMarker = (type: Marker['type']) => {
    const newMarker: Marker = {
      id: Math.random().toString(36).substring(7),
      text: type === 'header' ? '1.64' : 
            type === 'item-earn' ? '0.5元' : 
            type === 'settle-date' ? '2026-05-26' :
            type === 'update-date' ? '2026-05-28' :
            '2562086766',
      x: 35, // Start at 35% width
      y: 35 + markers.length * 5, // Offset based on count in %
      fontSize: type === 'header' ? 26 : type === 'item-earn' ? 16 : 14,
      fontWeight: type === 'header' ? 600 : type === 'item-earn' ? 600 : 400,
      color: (type === 'info' || type === 'settle-date' || type === 'update-date') ? '#333333' : '#6A5AFA',
      opacity: 1,
      type
    };
    setMarkers([...markers, newMarker]);
  };

  const updateMarker = (id: string, updates: Partial<Marker>) => {
    setMarkers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteMarker = (id: string) => {
    setMarkers(prev => prev.filter(m => m.id !== id));
  };

  return (
    <div className="h-screen w-full flex flex-col bg-white overflow-hidden font-sans relative">
      
      {/* Invisible Toggle Area (Secret trigger in top-right) */}
      <div 
        onClick={() => setShowToolbar(!showToolbar)}
        className="fixed top-0 right-0 z-[110] w-16 h-16 cursor-default opacity-0"
        title="Toggle Menu"
      />

      {/* Top Controls Bar (Toggleable) */}
      <motion.div 
        initial={false}
        animate={{ y: showToolbar ? 0 : -100, opacity: showToolbar ? 1 : 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 100 }}
        className="h-20 bg-white shadow-2xl border-b border-gray-100 px-6 flex items-center justify-center gap-4 z-[100] absolute top-4 left-4 right-4 mx-auto max-w-lg rounded-3xl"
      >
        <button 
          onClick={() => appBgInputRef.current?.click()}
          className="flex flex-col items-center justify-center bg-gray-900 text-white hover:bg-black px-6 py-2 rounded-2xl text-sm font-medium transition-all active:scale-95 shadow-sm"
        >
          <Layout size={18} />
          <span className="text-[11px] mt-1">上传背景图</span>
        </button>
        
        <div className="w-[1px] h-8 bg-gray-100 mx-1" />

        <div className="flex items-center gap-3">
          <button 
            onClick={() => addMarker('header')}
            className="flex flex-col items-center justify-center px-4 py-2 rounded-2xl bg-purple-50 text-purple-600 hover:bg-purple-100 transition-all font-bold text-[10px] text-center"
          >
            <Coins size={18} />
            <span className="mt-1">中心收益</span>
          </button>
          <button 
            onClick={() => addMarker('item-earn')}
            className="flex flex-col items-center justify-center px-4 py-2 rounded-2xl bg-purple-50 text-purple-600 hover:bg-purple-100 transition-all font-bold text-[10px] text-center"
          >
            <Plus size={18} />
            <span className="mt-1">列表收益</span>
          </button>
          <button 
            onClick={() => addMarker('info')}
            className="flex flex-col items-center justify-center px-4 py-2 rounded-2xl bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all font-bold text-[10px] text-center"
          >
            <Fingerprint size={18} />
            <span className="mt-1">信息文本</span>
          </button>
          <button 
            onClick={() => addMarker('settle-date')}
            className="flex flex-col items-center justify-center px-4 py-2 rounded-2xl bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all font-bold text-[10px] text-center"
          >
            <Calendar size={18} className="text-gray-400" />
            <span className="mt-1">结算日期</span>
          </button>
          <button 
            onClick={() => addMarker('update-date')}
            className="flex flex-col items-center justify-center px-4 py-2 rounded-2xl bg-gray-50 text-gray-600 hover:bg-gray-100 transition-all font-bold text-[10px] text-center"
          >
            <Clock size={18} className="text-gray-400" />
            <span className="mt-1">更新日期</span>
          </button>
        </div>

        <div className="w-[1px] h-8 bg-gray-100 mx-1" />

        <button 
          onClick={() => {
            if(confirm("确定清空吗？")) setMarkers([]);
          }}
          className="text-gray-300 hover:text-red-400 p-2 rounded-2xl hover:bg-red-50 transition-all flex flex-col items-center"
        >
          <RotateCcw size={18} />
        </button>
      </motion.div>

      {/* Marker Editing Modal */}
      {editingMarker && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[32px] p-8 w-full max-w-[360px] shadow-2xl"
          >
            <h3 className="text-xl font-bold mb-6 text-gray-900">编辑内容</h3>
            
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">文本内容</label>
                <input 
                  autoFocus
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-lg outline-none focus:border-purple-500 transition-colors"
                  value={editingMarker.text}
                  onChange={(e) => setEditingMarker({ ...editingMarker, text: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">文字颜色</label>
                  <input 
                    type="color"
                    className="w-full h-12 bg-gray-50 border border-gray-100 rounded-2xl p-1 cursor-pointer"
                    value={editingMarker.color}
                    onChange={(e) => setEditingMarker({ ...editingMarker, color: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">字号 ({editingMarker.fontSize}px)</label>
                  <input 
                    type="range"
                    min="8"
                    max="80"
                    className="w-full accent-purple-500 h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer mt-4"
                    value={editingMarker.fontSize}
                    onChange={(e) => setEditingMarker({ ...editingMarker, fontSize: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">透明度 ({(editingMarker.opacity * 100).toFixed(0)}%)</label>
                <input 
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  className="w-full accent-purple-500 h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer mt-2"
                  value={editingMarker.opacity}
                  onChange={(e) => setEditingMarker({ ...editingMarker, opacity: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className="mt-10 flex gap-3">
              <button 
                onClick={() => setEditingMarker(null)}
                className="flex-1 bg-gray-100 text-gray-500 py-3.5 rounded-2xl font-bold transition-all active:scale-95"
              >
                取消
              </button>
              <button 
                onClick={() => {
                  updateMarker(editingMarker.id, { 
                    text: editingMarker.text, 
                    fontSize: editingMarker.fontSize,
                    color: editingMarker.color,
                    opacity: editingMarker.opacity
                  });
                  setEditingMarker(null);
                }}
                className="flex-1 bg-[#6A5AFA] text-white py-3.5 rounded-2xl font-bold shadow-lg shadow-purple-500/30 transition-all active:scale-95"
              >
                保存修改
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Canvas Scroll Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden bg-white relative scroll-smooth hide-scrollbar flex flex-col items-center">
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={appBgInputRef} 
          onChange={(e) => {
            if (e.target.files?.[0]) {
              const reader = new FileReader();
              reader.onload = (ev) => ev.target?.result && setAppBg(ev.target.result as string);
              reader.readAsDataURL(e.target.files[0]);
            }
          }}
        />

        {/* The Frame Container - Occupies full width on mobile, max width on desktop */}
        <div className="relative w-full max-w-[450px] min-h-full bg-white flex flex-col">
          {appBg ? (
            <div className="relative w-full h-auto">
              <img 
                src={appBg} 
                className="w-full h-auto block pointer-events-none select-none" 
                alt="bg"
              />
              
              {/* Markers Layer */}
              <div className="absolute inset-0 pointer-events-none">
                <div ref={containerRef} className="relative w-full h-full pointer-events-auto">
                  {markers.map(m => (
                    <DraggableMarker 
                      key={m.id} 
                      marker={m} 
                      onUpdate={updateMarker} 
                      onDelete={deleteMarker} 
                      onEdit={setEditingMarker}
                      containerRef={containerRef}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div 
              className="flex-1 w-full flex flex-col items-center justify-center p-12 text-center cursor-pointer group min-h-screen"
              onClick={() => appBgInputRef.current?.click()}
            >
              <div className="w-24 h-24 bg-gray-50 rounded-[40px] flex items-center justify-center mb-8 border border-gray-100 group-hover:scale-110 group-hover:bg-purple-50 transition-all duration-500 shadow-sm">
                <Layout size={44} className="text-gray-300 group-hover:text-purple-400 transition-colors" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4 tracking-tight">上传背景图</h2>
              <p className="text-gray-400 text-base leading-relaxed max-w-xs mx-auto mb-10">
                图片将铺满屏幕宽度显示<br/>
                右上角隐藏区域可触发菜单
              </p>
              
              <div className="flex items-center gap-3 text-xs text-purple-600 bg-purple-50 px-6 py-2.5 rounded-full border border-purple-100 uppercase tracking-widest font-bold">
                <MousePointer2 size={14} />
                点击此处开始
              </div>
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
}
