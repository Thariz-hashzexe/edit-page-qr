import { useEffect, useState } from 'react';
import { VideoMetadata } from '../types';
import { Trash2, ExternalLink, Clock, Download, HardDrive, Video, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [videos, setVideos] = useState<VideoMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVideos = async () => {
    try {
      const res = await fetch('/api/videos');
      const data = await res.json();
      setVideos(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
    const interval = setInterval(fetchVideos, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const getTimeRemaining = (uploadedAt: number) => {
    const expiresAt = uploadedAt + (30 * 60 * 1000);
    const remaining = expiresAt - Date.now();
    if (remaining <= 0) return 'Expired';
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-[#070a14] p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <Link to="/" className="text-muted hover:text-white transition-colors text-sm flex items-center gap-2 mb-4">
              <ChevronLeft size={16} />
              Back to Converter
            </Link>
            <h1 className="text-4xl font-display font-bold tracking-tight">System <span className="text-[#7c6ff7]">Dashboard</span></h1>
            <p className="text-muted mt-2">Monitor active uploads and transmission status.</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-[#7c6ff7]/20 rounded-xl flex items-center justify-center text-[#7c6ff7]">
                <Video size={20} />
              </div>
              <div>
                <div className="text-2xl font-bold">{videos.length}</div>
                <div className="text-[10px] uppercase font-bold text-muted tracking-wider">Active Files</div>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-[#22d3a0]/20 rounded-xl flex items-center justify-center text-[#22d3a0]">
                <Download size={20} />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {videos.reduce((acc, v) => acc + v.downloadCount, 0)}
                </div>
                <div className="text-[10px] uppercase font-bold text-muted tracking-wider">Total Pulls</div>
              </div>
            </div>
          </div>
        </header>

        <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden backdrop-blur-xl shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-[11px] font-bold text-muted uppercase tracking-wider">
                  <th className="px-8 py-5">Video Details</th>
                  <th className="px-8 py-5">Size</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5">Expires</th>
                  <th className="px-8 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {videos.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center text-muted">
                      <div className="flex flex-col items-center gap-4">
                        <HardDrive size={48} className="opacity-10" />
                        <p>No active uploads found in the system cache.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  videos.map(video => (
                    <tr key={video.id} className="group hover:bg-white/5 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-muted group-hover:text-white transition-colors">
                            <Video size={18} />
                          </div>
                          <div>
                            <div className="font-medium text-sm text-white max-w-[200px] truncate">{video.originalName}</div>
                            <div className="text-[10px] text-muted font-mono">{video.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm text-muted">
                        {(video.size / (1024 * 1024)).toFixed(1)} MB
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full ${video.downloadCount > 0 ? 'bg-[#22d3a0] shadow-[0_0_8px_#22d3a0]' : 'bg-orange-400'}`} />
                          <span className="text-xs font-medium">{video.downloadCount} Downloads</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 font-mono text-xs text-[#7c6ff7]">
                        <div className="flex items-center gap-2">
                          <Clock size={12} />
                          {getTimeRemaining(video.uploadedAt)}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-3 opacity-40 group-hover:opacity-100 transition-opacity">
                          <a 
                            href={`/v/${video.id}`} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-2 hover:bg-white/10 rounded-lg text-muted hover:text-white transition-colors"
                            title="View Share Page"
                          >
                            <ExternalLink size={18} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        <footer className="mt-8 text-center text-muted text-[10px] uppercase tracking-widest font-bold">
          System operational &bull; Memory cache active &bull; V1.0.0
        </footer>
      </div>
    </div>
  );
}
