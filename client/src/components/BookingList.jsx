

const BookingList = ({ bookings }) => {
    if (!bookings || bookings.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-10 text-slate-500">
                <p>No active bookings.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4 pr-2">
            {bookings.map((booking) => (
                <div key={booking._id} className="group p-5 rounded-2xl bg-slate-800/40 border border-slate-700/50 hover:bg-slate-800/60 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 overflow-hidden relative">
                    {/* Status accent bar */}
                    <div className={`absolute top-0 left-0 w-1 h-full ${booking.status === 'Approved' ? 'bg-emerald-500' :
                            booking.status === 'Rejected' ? 'bg-rose-500' : 'bg-amber-500'
                        }`}></div>

                    <div className="flex flex-col gap-4">
                        <div className="flex items-start justify-between">
                            <div className="space-y-1">
                                <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors tracking-tight">
                                    {booking.purpose}
                                </h3>
                                <div className="flex items-center gap-2 text-sm">
                                    <span className="text-blue-400 font-semibold uppercase tracking-wider text-[10px]">Venue: {booking.resource?.name}</span>
                                    {booking.resource?.type && <span className="text-slate-500 text-[10px] bg-slate-700/30 px-2 py-0.5 rounded uppercase tracking-widest">{booking.resource.type}</span>}
                                </div>
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <span className={`px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full border ${booking.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                        booking.status === 'Rejected' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                            'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                    }`}>
                                    {booking.status}
                                </span>
                                {booking.isNudged && (
                                    <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 text-[9px] font-bold border border-rose-500/30 animate-pulse tracking-widest uppercase">
                                        Action Required
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div className="space-y-2">
                                <p className="text-slate-400 flex items-center gap-2">
                                    <span className="text-slate-600 font-bold uppercase text-[10px] w-20">Timing</span>
                                    <span className="text-slate-300 font-mono">
                                        {new Date(booking.startTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                        <span className="mx-2 text-slate-600">to</span>
                                        {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </p>
                                {booking.chiefGuest && (
                                    <p className="text-slate-400 flex items-center gap-2">
                                        <span className="text-slate-600 font-bold uppercase text-[10px] w-20">Chief Guest</span>
                                        <span className="text-blue-300">{booking.chiefGuest}</span>
                                    </p>
                                )}
                            </div>
                            <div className="space-y-2">
                                {booking.coordinator && (
                                    <p className="text-slate-400 flex items-center gap-2">
                                        <span className="text-slate-600 font-bold uppercase text-[10px] w-20">Incharge</span>
                                        <span className="text-slate-300">{booking.coordinator.name}</span>
                                    </p>
                                )}
                                {booking.description && (
                                    <p className="text-slate-400 flex items-start gap-2">
                                        <span className="text-slate-600 font-bold uppercase text-[10px] w-20 mt-1">Info</span>
                                        <span className="text-slate-400 italic text-xs leading-relaxed">"{booking.description}"</span>
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default BookingList;
