import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { AlertCircle, CheckCircle2, Clock, Send, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const ComplaintsPage = () => {
    const { user } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [resources, setResources] = useState([]);
    const [formData, setFormData] = useState({ resource: '', description: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const [resComplaints, resResources] = await Promise.all([
                axios.get('http://localhost:5000/api/complaints', { headers: { 'x-auth-token': token } }),
                axios.get('http://localhost:5000/api/resources', { headers: { 'x-auth-token': token } })
            ]);
            setComplaints(resComplaints.data);
            setResources(resResources.data);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load complaints');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/complaints', formData, {
                headers: { 'x-auth-token': token }
            });
            toast.success('Complaint filed successfully');
            fetchData();
            setFormData({ resource: '', description: '' });
        } catch (err) {
            toast.error('Error filing complaint');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen bg-slate-900 border-l border-slate-800">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto custom-scrollbar">
                <div className="max-w-5xl mx-auto space-y-10">
                    <header className="flex justify-between items-center">
                        <div>
                            <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                                <MessageSquare className="w-8 h-8 text-red-500" />
                                Campus Support
                            </h2>
                            <p className="text-slate-400 mt-1">Report issues or request maintenance for campus resources.</p>
                        </div>
                    </header>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                        {/* Complaint Form */}
                        <div className="lg:col-span-1">
                            <div className="glass p-6 rounded-2xl border border-slate-700/50 sticky top-8">
                                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                    <Send className="w-5 h-5 text-blue-400" />
                                    File a Complaint
                                </h3>
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">Resource / Venue</label>
                                        <select
                                            name="resource"
                                            value={formData.resource}
                                            onChange={handleChange}
                                            required
                                            className="input-field block w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white outline-none focus:ring-2 focus:ring-blue-500/50 appearance-none"
                                        >
                                            <option value="" className="bg-slate-900">Select Resource</option>
                                            {resources.map(r => (
                                                <option key={r._id} value={r._id} className="bg-slate-900">{r.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-2">Description</label>
                                        <textarea
                                            name="description"
                                            placeholder="What is the issue? (e.g. Broken AC, Light not working)"
                                            value={formData.description}
                                            onChange={handleChange}
                                            required
                                            rows="4"
                                            className="input-field block w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-xl text-white outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-red-500/20 active:scale-95 disabled:opacity-50"
                                    >
                                        {loading ? 'Submitting...' : 'Submit Complaint'}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Complaints History */}
                        <div className="lg:col-span-2 space-y-6">
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                <Clock className="w-5 h-5 text-slate-400" />
                                Request History
                            </h3>

                            {complaints.length === 0 ? (
                                <div className="glass p-10 rounded-2xl border border-slate-700/50 text-center">
                                    <CheckCircle2 className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                                    <p className="text-slate-500">No active complaints. Everything looks great!</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {complaints.map((c) => (
                                        <div key={c._id} className="glass p-5 rounded-2xl border border-slate-700/50 hover:bg-slate-800/40 transition-colors group">
                                            <div className="flex justify-between items-start gap-4">
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-3">
                                                        <span className={`p-1.5 rounded-lg ${c.status === 'Resolved' ? 'bg-green-500/10 text-green-400' : 'bg-orange-500/10 text-orange-400'}`}>
                                                            {c.status === 'Resolved' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                                        </span>
                                                        <span className="text-slate-400 text-sm font-medium">Ticket ID: #{c._id.slice(-6).toUpperCase()}</span>
                                                    </div>
                                                    <p className="text-white font-medium text-lg">{c.description}</p>
                                                    <div className="flex items-center gap-4 text-sm text-slate-500">
                                                        <span className="flex items-center gap-1.5 uppercase tracking-wider text-[10px] font-bold text-blue-400">
                                                            Venue: {c.resource?.name}
                                                        </span>
                                                        <span>•</span>
                                                        <span>{new Date(c.date).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${c.status === 'Resolved'
                                                        ? 'bg-green-500/10 text-green-500 border-green-500/20'
                                                        : 'bg-orange-500/10 text-orange-500 border-orange-500/20 animate-pulse'
                                                    }`}>
                                                    {c.status}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ComplaintsPage;
