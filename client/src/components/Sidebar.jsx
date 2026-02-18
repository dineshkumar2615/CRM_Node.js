import { Home, Calendar, Users, ClipboardList, LogOut, Building, Megaphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import NotificationCenter from './NotificationCenter';

const Sidebar = ({ role }) => {
    const { logout } = useAuth();
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    const links = [
        { name: 'Dashboard', path: '/dashboard', icon: Home },
    ];

    if (role === 'Admin' || role === 'Principal') {
        if (role === 'Principal') {
            links.push({ name: 'Manage Users', path: '/dashboard/users', icon: Users });
        }
        links.push({ name: 'Book Venue', path: '/dashboard/book', icon: Calendar });
        links.push({ name: 'Bookings', path: '/dashboard/bookings', icon: Calendar });
        links.push({ name: 'Resources', path: '/dashboard/resources', icon: Building });
        links.push({ name: 'Announcements', path: '/dashboard/announcements', icon: Megaphone });
        links.push({ name: 'Complaints', path: '/dashboard/admin/complaints', icon: ClipboardList });
    } else if (role === 'Faculty') {
        links.push({ name: 'Book Venue', path: '/dashboard/book', icon: Calendar });
        links.push({ name: 'Requests', path: '/dashboard/requests', icon: ClipboardList });
    } else if (role === 'Student') {
        links.push({ name: 'Book Venue', path: '/dashboard/book', icon: Calendar });
        links.push({ name: 'My Complaints', path: '/dashboard/complaints', icon: ClipboardList });
    }

    return (
        <div className="flex flex-col w-64 bg-slate-900/95 border-r border-slate-800 h-screen fixed backdrop-blur-sm z-[9999]">
            <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800 bg-gradient-to-r from-slate-900 to-slate-800">
                <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">Campus RMS</span>
                <NotificationCenter />
            </div>
            <div className="flex-1 overflow-y-auto pt-4">
                <nav className="px-3 space-y-2">
                    {links.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${isActive(link.path)
                                ? 'bg-gradient-to-r from-blue-600/20 to-violet-600/20 text-blue-400 border border-blue-500/30 shadow-lg shadow-blue-500/10'
                                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 hover:translate-x-1'
                                }`}
                        >
                            <link.icon className={`mr-3 h-5 w-5 ${isActive(link.path) ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'}`} />
                            {link.name}
                        </Link>
                    ))}
                    <div className="pt-4 mt-4 border-t border-slate-800">
                        <button
                            onClick={logout}
                            className="w-full flex items-center px-4 py-3 text-sm font-medium text-slate-400 rounded-xl hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
                        >
                            <LogOut className="mr-3 h-5 w-5" />
                            Logout
                        </button>
                    </div>
                </nav>
            </div>
        </div>
    );
};



export default Sidebar;
