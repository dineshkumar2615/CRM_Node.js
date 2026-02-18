import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import ProfileCard from '../../components/ProfileCard';
import BookingList from '../../components/BookingList';
import CalendarView from '../../components/CalendarView';
import AnalyticsCard from '../../components/AnalyticsCard';
import AnnouncementBanner from '../../components/AnnouncementBanner';
import axios from 'axios';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [complaints, setComplaints] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { 'x-auth-token': token } };

                const [resBookings, resComplaints, resStats] = await Promise.all([
                    axios.get('http://localhost:5000/api/bookings', config),
                    axios.get('http://localhost:5000/api/complaints', config),
                    axios.get('http://localhost:5000/api/stats/student', config)
                ]);

                setBookings(resBookings.data);
                setComplaints(resComplaints.data);
                setStats(resStats.data);
            } catch (err) {
                console.error("Error fetching student data", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return (
        <div className="flex h-screen bg-slate-900">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto space-y-8">
                    <AnnouncementBanner />
                    <ProfileCard user={user} />

                    {stats && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="glass p-8 rounded-2xl relative overflow-hidden flex flex-col justify-center">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                                <div className="flex items-center gap-4">
                                    <div className="p-4 rounded-2xl bg-blue-500/10 text-blue-400">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                    </div>
                                    <div>
                                        <h3 className="text-slate-400 text-sm font-medium uppercase tracking-wider">Events Organized</h3>
                                        <p className="text-4xl font-bold text-white tracking-tight">{stats.totals.events}</p>
                                    </div>
                                </div>
                            </div>

                            <AnalyticsCard
                                title="Booking Success"
                                type="pie"
                                data={{
                                    labels: stats.statusBreakdown.map(s => s._id),
                                    datasets: [{
                                        data: stats.statusBreakdown.map(s => s.count),
                                        backgroundColor: ['#10b981', '#f59e0b', '#f43f5e', '#3b82f6'],
                                        borderWidth: 0
                                    }]
                                }}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: { legend: { position: 'right', labels: { color: '#94a3b8', font: { size: 10 } } } }
                                }}
                            />

                            <AnalyticsCard
                                title="Favorite Venues"
                                type="bar"
                                data={{
                                    labels: stats.mostUsedVenues.map(v => v._id),
                                    datasets: [{
                                        label: 'Bookings',
                                        data: stats.mostUsedVenues.map(v => v.count),
                                        backgroundColor: '#3b82f6',
                                        borderRadius: 8
                                    }]
                                }}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: {
                                        y: { beginAtZero: true, grid: { color: '#334155' }, ticks: { color: '#94a3b8', stepSize: 1 } },
                                        x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 9 } } }
                                    }
                                }}
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="glass p-8 rounded-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-violet-500"></div>
                            <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                                <span className="p-2 mr-3 rounded-lg bg-blue-500/20 text-blue-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                </span>
                                My Bookings
                            </h2>
                            <div className="overflow-y-auto max-h-[400px] custom-scrollbar pr-2">
                                <BookingList bookings={bookings} />
                            </div>
                        </div>

                        <div className="glass p-8 rounded-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 to-rose-500"></div>
                            <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                                <span className="p-2 mr-3 rounded-lg bg-pink-500/20 text-pink-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                                </span>
                                My Complaints
                            </h2>
                            {complaints.length === 0 ? (
                                <div className="text-center py-10 text-slate-500">
                                    <p>No complaints filed.</p>
                                </div>
                            ) : (
                                <ul className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                                    {complaints.map(c => (
                                        <li key={c._id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <p className="text-sm font-medium text-slate-200">{c.description}</p>
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${c.status === 'Resolved' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                                    }`}>
                                                    {c.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 mt-2">{new Date(c.createdAt || Date.now()).toLocaleDateString()}</p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    {/* Calendar Section */}
                    <div className="glass p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-white flex items-center">
                                <span className="p-2 mr-3 rounded-lg bg-blue-500/20 text-blue-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                </span>
                                Booking Calendar
                            </h2>
                        </div>
                        <CalendarView bookings={bookings} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
