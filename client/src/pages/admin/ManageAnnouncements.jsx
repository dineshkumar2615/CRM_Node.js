import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { Megaphone, AlertTriangle, Info, Bell, Trash2, Calendar, Building, Users } from 'lucide-react';

const ManageAnnouncements = () => {
    const { user } = useAuth();
    const [announcements, setAnnouncements] = useState([]);
    const [resources, setResources] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        priority: 'Info',
        targetRoles: 'All',
        venue: '',
        expiresAt: ''
    });

    useEffect(() => {
        fetchAnnouncements();
        fetchResources();
    }, []);

    const fetchAnnouncements = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/announcements/active', {
                headers: { 'x-auth-token': token }
            });
            setAnnouncements(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchResources = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/resources', {
                headers: { 'x-auth-token': token }
            });
            setResources(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const payload = {
                ...formData,
                targetRoles: [formData.targetRoles], // Backend expects array
                venue: formData.venue || null,
                expiresAt: formData.expiresAt || null
            };

            console.log('Sending announcement payload:', payload);
            await axios.post('http://localhost:5000/api/announcements', payload, {
                headers: { 'x-auth-token': token }
            });
            fetchAnnouncements();
            setFormData({
                title: '',
                content: '',
                priority: 'Info',
                targetRoles: 'All',
                venue: '',
                expiresAt: ''
            });
            alert('Announcement posted successfully!');
        } catch (err) {
            console.error('Full Error Object:', err);
            console.error('Error Response Data:', err.response?.data);
            const errorMsg = err.response?.data?.message || err.response?.data || err.message;
            alert(`Error creating announcement: ${errorMsg}`);
        }
    };

    const deleteAnnouncement = async (id) => {
        if (!window.confirm('Delete this announcement?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/announcements/${id}`, {
                headers: { 'x-auth-token': token }
            });
            fetchAnnouncements();
        } catch (err) {
            alert('Error deleting announcement');
        }
    };

    const now = new Date();
    const activeAnnouncements = announcements.filter(a => !a.expiresAt || new Date(a.expiresAt) > now);
    const pastAnnouncements = announcements.filter(a => a.expiresAt && new Date(a.expiresAt) <= now);

    return (
        <div className="flex h-screen bg-slate-900">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto space-y-8 pb-20">

                    {/* Create Announcement Form */}
                    <div className="glass p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-violet-500"></div>
                        <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                            <span className="p-2 mr-3 rounded-lg bg-blue-500/20 text-blue-400">
                                <Megaphone className="w-5 h-5" />
                            </span>
                            Create New Announcement
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
                                    <input type="text" name="title" placeholder="Announcement Title" value={formData.title} onChange={handleChange} required className="input-field block w-full px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Priority</label>
                                    <select name="priority" value={formData.priority} onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                                        <option value="Info" className="bg-slate-800">Info</option>
                                        <option value="Important" className="bg-slate-800">Important</option>
                                        <option value="Critical" className="bg-slate-800">Critical</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Content</label>
                                <textarea name="content" placeholder="Announcement details..." value={formData.content} onChange={handleChange} required rows="3" className="input-field block w-full px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Target Role</label>
                                    <select name="targetRoles" value={formData.targetRoles} onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                                        <option value="All">All</option>
                                        <option value="Student">Students Only</option>
                                        <option value="Faculty">Faculty Only</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Related Venue (Optional)</label>
                                    <select name="venue" value={formData.venue} onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 appearance-none">
                                        <option value="">None / General</option>
                                        {resources.map(v => (
                                            <option key={v._id} value={v._id} className="bg-slate-800">{v.name} ({v.type})</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Expiry Date (Optional)</label>
                                    <input type="date" name="expiresAt" value={formData.expiresAt} onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                                </div>
                            </div>

                            <button type="submit" className="btn-primary w-full md:w-auto px-8 py-3 text-base shadow-lg shadow-blue-500/20">
                                Send Announcement
                            </button>
                        </form>
                    </div>

                    {/* Announcement Lists */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Active Announcements */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-4">
                                <Bell className="text-blue-400" />
                                Active Broadcasts
                            </h2>
                            <div className="space-y-4">
                                {activeAnnouncements.map(ann => (
                                    <AnnouncementItem key={ann._id} ann={ann} onDelete={deleteAnnouncement} />
                                ))}
                                {activeAnnouncements.length === 0 && (
                                    <p className="text-slate-500 text-center py-8 glass rounded-2xl">No active announcements</p>
                                )}
                            </div>
                        </div>

                        {/* Past Announcements */}
                        <div className="space-y-4">
                            <h2 className="text-xl font-bold text-slate-400 flex items-center gap-2 mb-4">
                                <Calendar className="text-slate-500" />
                                Announcement History
                            </h2>
                            <div className="space-y-4 opacity-60">
                                {pastAnnouncements.map(ann => (
                                    <AnnouncementItem key={ann._id} ann={ann} onDelete={deleteAnnouncement} isPast={true} />
                                ))}
                                {pastAnnouncements.length === 0 && (
                                    <p className="text-slate-500 text-center py-8 glass rounded-2xl">No past announcements</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AnnouncementItem = ({ ann, onDelete, isPast = false }) => (
    <div className="glass p-5 rounded-2xl flex items-start justify-between group">
        <div className="flex gap-4">
            <div className={`p-3 rounded-xl flex-shrink-0 ${ann.priority === 'Critical' ? 'bg-red-500/20 text-red-500' :
                ann.priority === 'Important' ? 'bg-amber-500/20 text-amber-500' :
                    'bg-blue-500/20 text-blue-400'
                }`}>
                {ann.priority === 'Critical' ? <AlertTriangle size={20} /> : <Info size={20} />}
            </div>
            <div>
                <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-bold text-white">{ann.title}</h3>
                    <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border ${ann.priority === 'Critical' ? 'border-red-500/50 text-red-400' :
                        ann.priority === 'Important' ? 'border-amber-500/50 text-amber-400' :
                            'border-blue-500/50 text-blue-400'
                        }`}>
                        {ann.priority}
                    </span>
                </div>
                <p className="text-slate-400 text-sm mb-3">{ann.content}</p>
                <div className="flex flex-wrap gap-4 text-[10px] font-medium text-slate-500">
                    {ann.venue && (
                        <div className="flex items-center gap-1 text-emerald-400/80">
                            <Building className="w-3 h-3" />
                            Venue: {ann.venue.name}
                        </div>
                    )}
                    <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {isPast ? 'Expired: ' : 'Posted: '} {new Date(ann.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        Target: {ann.targetRoles.join(', ')}
                    </div>
                </div>
            </div>
        </div>
        <button onClick={() => onDelete(ann._id)} className="p-2 rounded-lg bg-slate-800 text-slate-500 hover:bg-red-500/20 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100">
            <Trash2 className="w-4 h-4" />
        </button>
    </div>
);

export default ManageAnnouncements;
