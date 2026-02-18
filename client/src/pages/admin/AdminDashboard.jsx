import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import ProfileCard from '../../components/ProfileCard';
import BookingList from '../../components/BookingList';
import AnalyticsCard from '../../components/AnalyticsCard';
import AnnouncementBanner from '../../components/AnnouncementBanner';
import axios from 'axios';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [resources, setResources] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { 'x-auth-token': token } };

                const [resBookings, resResources, resStats] = await Promise.all([
                    axios.get('http://localhost:5000/api/bookings', config),
                    axios.get('http://localhost:5000/api/resources', config),
                    axios.get('http://localhost:5000/api/stats/admin', config)
                ]);

                setBookings(resBookings.data);
                setResources(resResources.data);
                setStats(resStats.data);
            } catch (err) {
                console.error("Error fetching admin data", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Calculate free venues (simplified: total - booked now)
    // This logic is complex because 'booked now' depends on time.
    // For now, let's just show total resources.

    return (
        <div className="flex h-screen bg-slate-900">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto space-y-8">
                    <AnnouncementBanner />
                    <ProfileCard user={user} />

                    {stats && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <AnalyticsCard
                                title="Booking Status"
                                type="pie"
                                data={{
                                    labels: stats.statusBreakdown.map(s => s._id),
                                    datasets: [{
                                        data: stats.statusBreakdown.map(s => s.count),
                                        backgroundColor: ['#10b981', '#f59e0b', '#f43f5e', '#3b82f6', '#8b5cf6'],
                                        borderWidth: 0
                                    }]
                                }}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', font: { size: 10 } } } }
                                }}
                            />
                            <AnalyticsCard
                                title="Venue Utilization"
                                type="bar"
                                data={{
                                    labels: stats.venueUtilization.map(v => v._id),
                                    datasets: [{
                                        label: 'Bookings',
                                        data: stats.venueUtilization.map(v => v.count),
                                        backgroundColor: '#3b82f6',
                                        borderRadius: 8
                                    }]
                                }}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: {
                                        y: { beginAtZero: true, grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
                                        x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                                    }
                                }}
                            />
                            <AnalyticsCard
                                title="Dept Activity"
                                type="bar"
                                data={{
                                    labels: stats.deptUtilization.map(d => d._id || 'General'),
                                    datasets: [{
                                        label: 'Bookings',
                                        data: stats.deptUtilization.map(d => d.count),
                                        backgroundColor: '#8b5cf6',
                                        borderRadius: 8
                                    }]
                                }}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: {
                                        y: { beginAtZero: true, grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
                                        x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
                                    }
                                }}
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="glass p-8 rounded-2xl relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                            <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                                <span className="p-2 mr-3 rounded-lg bg-emerald-500/20 text-emerald-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                                </span>
                                Resource Overview
                            </h2>
                            <div className="flex items-end mb-6">
                                <span className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">{resources.length}</span>
                                <span className="ml-3 text-sm text-slate-400 mb-2">Total Venues/Labs</span>
                            </div>

                            <div className="mt-4 space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                                {resources.map(r => (
                                    <div key={r._id} className="flex justify-between items-center p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                        <span className="font-medium text-slate-200">{r.name}</span>
                                        <span className="text-xs px-2 py-1 rounded-full bg-slate-700 text-slate-300">{r.type}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="glass p-8 rounded-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-indigo-500"></div>
                            <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                                <span className="p-2 mr-3 rounded-lg bg-purple-500/20 text-purple-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                </span>
                                Recent Bookings
                            </h2>
                            <div className="overflow-y-auto max-h-[400px] custom-scrollbar">
                                <BookingList bookings={bookings} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
