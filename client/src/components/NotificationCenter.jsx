import React, { useState } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { Bell, Check, Trash2, Calendar, AlertCircle, Info, Megaphone } from 'lucide-react';

const NotificationCenter = () => {
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const [isOpen, setIsOpen] = useState(false);

    const getTypeIcon = (type) => {
        switch (type) {
            case 'Booking': return <Calendar className="w-4 h-4 text-blue-400" />;
            case 'Complaint': return <AlertCircle className="w-4 h-4 text-rose-400" />;
            case 'Announcement': return <Megaphone className="w-4 h-4 text-amber-400" />;
            default: return <Info className="w-4 h-4 text-indigo-400" />;
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 transition-all group"
            >
                <Bell className={`w-5 h-5 ${unreadCount > 0 ? 'text-amber-400' : 'text-slate-400 group-hover:text-white'}`} />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-slate-900 shadow-lg">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
                    <div className="absolute left-0 mt-3 w-80 max-h-[500px] bg-slate-900/95 backdrop-blur-xl p-4 rounded-2xl z-[10000] overflow-hidden shadow-2xl border border-white/10 flex flex-col">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
                            <h3 className="text-white font-bold flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                                Notifications
                            </h3>
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    className="text-xs text-blue-400 hover:text-blue-300 font-medium transition-colors"
                                >
                                    Mark all read
                                </button>
                            )}
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                            {notifications.length === 0 ? (
                                <div className="py-12 text-center text-slate-500 font-medium">
                                    <Bell className="w-12 h-12 mx-auto mb-3 opacity-10" />
                                    <p className="text-sm">Stay tuned for alerts!</p>
                                </div>
                            ) : (
                                notifications.map(n => (
                                    <div
                                        key={n._id}
                                        onClick={() => {
                                            if (!n.isRead) markAsRead(n._id);
                                        }}
                                        className={`p-3 rounded-xl transition-all cursor-pointer relative group ${n.isRead ? 'bg-slate-800/30' : 'bg-slate-700/30 border-l-2 border-l-blue-500 shadow-inner'
                                            } hover:bg-slate-700/50`}
                                    >
                                        <div className="flex gap-3">
                                            <div className={`p-2 rounded-lg ${n.isRead ? 'bg-slate-900/50' : 'bg-blue-500/10'} h-fit`}>
                                                {getTypeIcon(n.type)}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start">
                                                    <h4 className={`text-sm font-bold ${n.isRead ? 'text-slate-400' : 'text-white'}`}>{n.title}</h4>
                                                    {!n.isRead && <span className="w-2 h-2 rounded-full bg-blue-500 mt-1"></span>}
                                                </div>
                                                <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">{n.message}</p>
                                                <span className="text-[10px] text-slate-500 mt-2 block font-medium">
                                                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationCenter;
