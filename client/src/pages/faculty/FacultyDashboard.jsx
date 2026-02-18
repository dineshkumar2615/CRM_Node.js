import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import ProfileCard from '../../components/ProfileCard';
import BookingList from '../../components/BookingList';
import CalendarView from '../../components/CalendarView';
import AnalyticsCard from '../../components/AnalyticsCard';
import AnnouncementBanner from '../../components/AnnouncementBanner';
import axios from 'axios';

const FacultyDashboard = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { 'x-auth-token': token } };

                const fetchAll = [
                    axios.get('http://localhost:5000/api/bookings', config)
                ];

                if (user.designation === 'HOD') {
                    fetchAll.push(axios.get('http://localhost:5000/api/stats/hod', config));
                }

                const results = await Promise.all(fetchAll);
                setBookings(results[0].data);
                if (user.designation === 'HOD' && results[1]) {
                    setStats(results[1].data);
                }
            } catch (err) {
                console.error("Error fetching faculty data", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user.designation]);

    const myBookings = bookings.filter(b => (b.user?._id === user.id || b.user?.id === user.id));
    const pendingRequests = bookings.filter(b => {
        const isCoordinator = b.coordinator?._id === user.id || b.coordinator?.id === user.id;
        if (user.designation === 'HOD') {
            return b.status === 'Pending HOD' || (isCoordinator && b.status === 'Pending Faculty');
        }
        return isCoordinator && b.status === 'Pending Faculty';
    });

    return (
        <div className="flex h-screen bg-slate-900">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto space-y-8">
                    <AnnouncementBanner />
                    <ProfileCard user={user} />

                    {user.designation === 'HOD' && stats && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <AnalyticsCard
                                title="Dept Request Status"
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
                                title="Faculty Review Activity"
                                type="bar"
                                data={{
                                    labels: stats.facultyWorkload.map(f => f._id),
                                    datasets: [{
                                        label: 'Bookings',
                                        data: stats.facultyWorkload.map(f => f.count),
                                        backgroundColor: '#f59e0b',
                                        borderRadius: 8
                                    }]
                                }}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: {
                                        y: { beginAtZero: true, grid: { color: '#334155' }, ticks: { color: '#94a3b8' } },
                                        x: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 9 } } }
                                    }
                                }}
                            />
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="glass p-8 rounded-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-amber-500"></div>
                            <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                                <span className="p-2 mr-3 rounded-lg bg-orange-500/20 text-orange-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                </span>
                                Pending Requests
                            </h2>
                            {pendingRequests.length === 0 ? (
                                <div className="text-center py-10 text-slate-500">
                                    <p>No pending requests.</p>
                                </div>
                            ) : (
                                <div className="overflow-y-auto max-h-[400px] custom-scrollbar pr-2">
                                    <BookingList bookings={pendingRequests} />
                                </div>
                            )}
                        </div>

                        <div className="glass p-8 rounded-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-violet-500"></div>
                            <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                                <span className="p-2 mr-3 rounded-lg bg-blue-500/20 text-blue-400">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
                                </span>
                                My Bookings
                            </h2>
                            <div className="overflow-y-auto max-h-[400px] custom-scrollbar pr-2">
                                <BookingList bookings={myBookings} />
                            </div>
                        </div>
                    </div>

                    {/* Calendar Section */}
                    <div className="glass p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-white flex items-center">
                                <span className="p-2 mr-3 rounded-lg bg-indigo-500/20 text-indigo-400">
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

export default FacultyDashboard;
