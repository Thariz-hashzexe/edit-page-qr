import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Download, Video, ShieldCheck, Clock, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { VideoMetadata } from '../types';

export default function DownloadPage() {
  const { id } = useParams();
  const [meta, setMeta] = useState<VideoMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const res = await fetch(`/api/video/${id}`);
        if (!res.ok) throw new Error('Video not found or expired');
        const data = await res.json();
        setMeta(data);
        
        // Auto-trigger download
        setTimeout(() => {
          const link = document.createElement('a');
          link.href = `/download/${id}`;
          link.click();
        }, 1000);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMeta();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-[#070a14] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-[#7c6ff7]/30 border-t-[#7c6ff7] rounded-full animate-spin" />
    </div>
  );

  if (error || !meta) return (
    <div className="min-h-screen bg-[#070a14] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center text-red-500 mb-6">
        <Clock size={40} />
      </div>
      <h1 className="text-3xl font-display font-bold mb-4">Link Expired</h1>
      <p className="text-muted max-w-xs mx-auto mb-8">
        Uploaded videos are automatically deleted after 30 minutes to protect your privacy.
      </p>
      <a href="/" className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">
        Go Back Home
      </a>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070a14] relative overflow-hidden flex flex-col items-center p-6">
      <div className="orbs">
        <div className="orb o1 opacity-20" />
        <div className="orb o2 opacity-20" />
      </div>

      <header className="w-full max-w-lg pt-12 pb-16 flex flex-col items-center gap-4 relative z-10">
        <div className="w-16 h-16 bg-gradient-to-br from-[#7c6ff7] to-[#4facfe] rounded-2xl flex items-center justify-center text-white shadow-2xl mb-2">
          <Smartphone size={32} />
        </div>
        <h1 className="text-2xl font-display font-bold">Download to Phone</h1>
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-[#7c6ff7]">
          <ShieldCheck size={14} />
          Secure Transfer
        </div>
      </header>

      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm bg-white/5 border border-white/10 rounded-[32px] p-8 relative z-10 backdrop-blur-xl shadow-2xl"
      >
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center text-muted mb-6">
            <Video size={48} />
          </div>
          <h2 className="text-xl font-display font-bold mb-1 truncate w-full">{meta.originalName}</h2>
          <p className="text-sm text-muted">{(meta.size / (1024 * 1024)).toFixed(1)} MB &bull; Video File</p>
        </div>

        <a 
          href={`/download/${id}`}
          className="w-full py-5 bg-gradient-to-r from-[#7c6ff7] to-[#4facfe] text-white font-bold rounded-2xl flex items-center justify-center gap-3 shadow-[0_8px_30px_rgba(124,111,247,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all mb-6"
        >
          <Download size={24} />
          Download Now
        </a>

        <div className="space-y-4 pt-6 border-t border-white/5">
          <div className="flex items-center gap-3 text-xs text-muted">
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#7c6ff7] font-bold">1</div>
            <span>Tap download and wait for the file to save.</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#7c6ff7] font-bold">2</div>
            <span>Check your phone's 'Downloads' folder.</span>
          </div>
        </div>
      </motion.main>

      <footer className="mt-auto py-12 text-center relative z-10">
        <p className="text-[10px] uppercase tracking-widest text-muted/40 font-bold mb-4">
          Self-Hosted &bull; No Tracking &bull; Auto-Cleanup
        </p>
        <div className="w-1 h-1 bg-white/20 rounded-full mx-auto" />
      </footer>
    </div>
  );
}
