import { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';

const RequestsPage = () => {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/bookings', {
                headers: { 'x-auth-token': token }
            });
            // HOD sees Pending HOD, Coordinator sees Pending Faculty
            setRequests(res.data); // Backend already filters for relevant history/actionable
            setLoading(false);
        } catch (err) {
            console.error(err);
        }
    };

    // Separate Actionable from History
    const actionableRequests = requests.filter(b => {
        const isHOD = user.designation === 'HOD';
        const isCoordinator = b.coordinator?._id === user.id;
        return (isHOD && b.status === 'Pending HOD') || (isCoordinator && b.status === 'Pending Faculty');
    });

    const historyRequests = requests.filter(b => {
        const isHOD = user.designation === 'HOD';
        const isCoordinator = b.coordinator?._id === user.id;
        const isActionable = (isHOD && b.status === 'Pending HOD') || (isCoordinator && b.status === 'Pending Faculty');
        return !isActionable;
    });

    const handleAction = async (id, action, reason = null) => {
        try {
            const token = localStorage.getItem('token');
            const status = action === 'Approved' ? 'Approved' : 'Rejected';

            await axios.put(`http://localhost:5000/api/bookings/${id}`,
                { status, rejectionReason: reason },
                { headers: { 'x-auth-token': token } }
            );
            fetchRequests(); // Refresh list
        } catch (err) {
            alert('Error updating request');
        }
    };

    const renderBookingItem = (booking, isHistory = false) => (
        <li key={booking._id} className={`p-4 rounded-xl border transition-colors ${isHistory ? 'bg-slate-800/30 border-slate-800/50' : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800'}`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <div className="flex items-center">
                        <span className="font-semibold text-xl text-white mr-3">{booking.purpose}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${booking.status === 'Pending Faculty' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                            booking.status === 'Pending HOD' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                                booking.status === 'Rejected' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            }`}>
                            {booking.status}
                        </span>
                        {booking.isNudged && booking.status !== 'Approved' && booking.status !== 'Rejected' && (
                            <span className="ml-2 px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[10px] font-bold border border-red-500/30 animate-pulse tracking-widest uppercase">
                                Nudged!
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-slate-400 flex items-center gap-2">
                        <span className="text-blue-400 font-bold uppercase text-[10px]">Venue</span>
                        <span className="text-slate-200">{booking.resource?.name}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-slate-500">By {booking.user?.name} ({booking.user?.department})</span>
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1 mt-2">
                        <p className="text-[11px] text-slate-500 flex items-center gap-2">
                            <span className="w-16 font-bold uppercase text-[9px]">Timing</span>
                            <span className="text-slate-300 font-mono">
                                {new Date(booking.startTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} → {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </p>
                        {booking.rejectionReason && (
                            <p className="text-[11px] text-red-400 flex items-center gap-2">
                                <span className="w-16 font-bold uppercase text-[9px]">Reason</span>
                                <span>{booking.rejectionReason}</span>
                            </p>
                        )}
                    </div>
                </div>
                {!isHistory && (
                    <div className="flex space-x-3">
                        <button
                            onClick={() => handleAction(booking._id, 'Approved')}
                            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg text-sm font-medium shadow-lg shadow-emerald-500/20 hover:scale-105 transition-transform"
                        >
                            Verify & Forward
                        </button>
                        <button
                            onClick={() => {
                                const reason = prompt('Reason for rejection?');
                                if (reason) handleAction(booking._id, 'Rejected', reason);
                            }}
                            className="px-4 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-lg text-sm font-medium shadow-lg shadow-red-500/20 hover:scale-105 transition-transform"
                        >
                            Reject
                        </button>
                    </div>
                )}
            </div>
        </li>
    );

    return (
        <div className="flex h-screen bg-slate-900">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto space-y-8">
                    {/* Actionable section */}
                    <div className="glass p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-amber-500"></div>
                        <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                            <span className="p-2 mr-3 rounded-lg bg-orange-500/20 text-orange-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
                            </span>
                            Pending Action
                        </h2>
                        {actionableRequests.length === 0 ? (
                            <p className="text-center py-10 text-slate-500">No pending actions.</p>
                        ) : (
                            <ul className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                                {actionableRequests.map(b => renderBookingItem(b))}
                            </ul>
                        )}
                    </div>

                    {/* History section */}
                    <div className="glass p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-700 to-slate-600"></div>
                        <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                            <span className="p-2 mr-3 rounded-lg bg-slate-700/50 text-slate-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </span>
                            Processing History
                        </h2>
                        {historyRequests.length === 0 ? (
                            <p className="text-center py-10 text-slate-500">No history available.</p>
                        ) : (
                            <ul className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
                                {historyRequests.map(b => renderBookingItem(b, true))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RequestsPage;
