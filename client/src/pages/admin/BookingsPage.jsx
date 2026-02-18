import { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';

const AdminBookingsPage = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/bookings', {
                headers: { 'x-auth-token': token }
            });
            // Admin sees everything, but let's filter for Actionable items
            // Pending (from Faculty), Verified (from Student->Faculty)
            setBookings(res.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
        }
    };

    const handleAction = async (id, status, reason = null) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/bookings/${id}`,
                { status, rejectionReason: reason },
                { headers: { 'x-auth-token': token } }
            );
            fetchBookings();
        } catch (err) {
            alert('Error updating booking');
        }
    };

    const handleNudge = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/bookings/${id}/nudge`, {}, {
                headers: { 'x-auth-token': token }
            });
            fetchBookings();
        } catch (err) {
            alert('Error nudging booking');
        }
    };

    const renderBookingItem = (booking, isHistory = false) => (
        <li key={booking._id} className={`p-4 rounded-xl border transition-colors ${isHistory ? 'bg-slate-800/30 border-slate-800/50' : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800'}`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                    <div className="flex items-center">
                        <span className="font-semibold text-lg text-white mr-2">{booking.purpose}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-widest border ${booking.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            booking.status === 'Rejected' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                'bg-violet-500/10 text-violet-400 border-violet-500/20'
                            }`}>
                            {booking.status}
                        </span>
                    </div>
                    <p className="text-sm text-slate-400">
                        <span className="text-blue-400 font-medium">{booking.resource?.name}</span> • By {booking.user?.name}
                    </p>
                    <p className="text-xs text-slate-500 font-mono">
                        {new Date(booking.startTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} → {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>
                {!isHistory && booking.status === 'Pending Admin' && (
                    <div className="flex space-x-3">
                        <button
                            onClick={() => handleAction(booking._id, 'Approved')}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-emerald-600/20"
                        >
                            Approve
                        </button>
                        <button
                            onClick={() => {
                                const reason = prompt('Reason for rejection?');
                                if (reason) handleAction(booking._id, 'Rejected', reason);
                            }}
                            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-rose-600/20"
                        >
                            Reject
                        </button>
                    </div>
                )}
                {!isHistory && (booking.status === 'Pending Faculty' || booking.status === 'Pending HOD') && (
                    <button
                        onClick={() => handleNudge(booking._id)}
                        disabled={booking.isNudged}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${booking.isNudged
                            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-orange-400 to-amber-500 text-white shadow-lg shadow-orange-500/20 hover:scale-105'
                            }`}
                    >
                        {booking.isNudged ? 'Already Notified' : 'Notify/Nudge'}
                    </button>
                )}
            </div>
        </li>
    );

    const actionableBookings = bookings.filter(b => b.status === 'Pending Admin');
    const stuckBookings = bookings.filter(b => b.status === 'Pending Faculty' || b.status === 'Pending HOD');
    const historyBookings = bookings.filter(b => b.status === 'Approved' || b.status === 'Rejected');

    return (
        <div className="flex h-screen bg-slate-900">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto space-y-8">

                    {/* Actionable Bookings */}
                    <div className="glass p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-violet-500"></div>
                        <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                            <span className="p-2 mr-3 rounded-lg bg-blue-500/20 text-blue-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </span>
                            Actionable Bookings
                        </h2>

                        {actionableBookings.length === 0 ? (
                            <div className="text-center py-10 text-slate-500">
                                <p>No pending bookings found.</p>
                            </div>
                        ) : (
                            <ul className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                                {actionableBookings.map((booking) => renderBookingItem(booking))}
                            </ul>
                        )}
                    </div>

                    {/* Stuck Bookings - Admin can Nudge */}
                    <div className="glass p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-amber-500"></div>
                        <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                            <span className="p-2 mr-3 rounded-lg bg-orange-500/20 text-orange-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>
                            </span>
                            Attention Required by Others
                        </h2>

                        {stuckBookings.length === 0 ? (
                            <div className="text-center py-10 text-slate-500">
                                <p>No bookings stuck at intermediate levels.</p>
                            </div>
                        ) : (
                            <ul className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                                {stuckBookings.map((booking) => renderBookingItem(booking))}
                            </ul>
                        )}
                    </div>

                    {/* Past Bookings */}
                    <div className="glass p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-slate-600 to-slate-400"></div>
                        <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                            <span className="p-2 mr-3 rounded-lg bg-slate-500/20 text-slate-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </span>
                            Booking History
                        </h2>

                        {historyBookings.length === 0 ? (
                            <div className="text-center py-10 text-slate-500">
                                <p>No previous records found.</p>
                            </div>
                        ) : (
                            <ul className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
                                {historyBookings.map((booking) => renderBookingItem(booking, true))}
                            </ul>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default AdminBookingsPage;
