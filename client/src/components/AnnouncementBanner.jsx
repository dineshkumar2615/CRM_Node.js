import { useState, useEffect } from 'react';
import axios from 'axios';
import { Megaphone, X, Info, AlertTriangle, AlertCircle, Building } from 'lucide-react';

const AnnouncementBanner = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [dismissedIds, setDismissedIds] = useState(() => {
        const saved = localStorage.getItem('dismissedAnnouncements');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/announcements/active', {
                headers: { 'x-auth-token': token }
            });
            // Filter out expired announcements for the banner
            const now = new Date();
            const active = res.data.filter(a => !a.expiresAt || new Date(a.expiresAt) > now);
            setAnnouncements(active);
        } catch (err) {
            console.error('Error fetching announcements:', err);
        }
    };

    const handleDismiss = (id) => {
        const newDismissed = [...dismissedIds, id];
        setDismissedIds(newDismissed);
        localStorage.setItem('dismissedAnnouncements', JSON.stringify(newDismissed));
    };

    const visibleAnnouncements = announcements.filter(ann => !dismissedIds.includes(ann._id));

    if (visibleAnnouncements.length === 0) return null;

    return (
        <div className="space-y-4 mb-8">
            {visibleAnnouncements.map((ann) => (
                <div key={ann._id} className={`relative glass p-5 rounded-2xl overflow-hidden animate-in slide-in-from-top duration-500 border-l-4 ${ann.priority === 'Critical' ? 'border-l-red-500 bg-red-500/5' :
                        ann.priority === 'Important' ? 'border-l-amber-500 bg-amber-500/5' :
                            'border-l-blue-500 bg-blue-500/5'
                    }`}>
                    <div className="flex gap-4 pr-12">
                        <div className={`p-3 rounded-xl flex-shrink-0 ${ann.priority === 'Critical' ? 'bg-red-500/20 text-red-500' :
                                ann.priority === 'Important' ? 'bg-amber-500/20 text-amber-500' :
                                    'bg-blue-500/20 text-blue-400'
                            }`}>
                            {ann.priority === 'Critical' ? <AlertCircle className="w-5 h-5" /> :
                                ann.priority === 'Important' ? <AlertTriangle className="w-5 h-5" /> :
                                    <Info className="w-5 h-5" />}
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h3 className="font-bold text-white text-lg">{ann.title}</h3>
                                {ann.priority !== 'Info' && (
                                    <span className={`text-[10px] uppercase font-black tracking-widest px-2 py-0.5 rounded-full ${ann.priority === 'Critical' ? 'bg-red-500 text-white shadow-lg shadow-red-500/40 animate-pulse' :
                                            'bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/40'
                                        }`}>
                                        {ann.priority}
                                    </span>
                                )}
                            </div>
                            <p className="text-slate-300 text-sm leading-relaxed mb-2">{ann.content}</p>
                            {ann.venue && (
                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded w-fit">
                                    <Building className="w-3 h-3" />
                                    VENUE: {ann.venue.name}
                                </div>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={() => handleDismiss(ann._id)}
                        className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-white transition-all"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            ))}
        </div>
    );
};

export default AnnouncementBanner;
