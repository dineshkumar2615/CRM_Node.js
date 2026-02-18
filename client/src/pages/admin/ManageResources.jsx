import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';

const ManageResources = () => {
    const { user } = useAuth();
    const [resources, setResources] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        type: 'Venue',
        institute: 'KSRCT',
        capacity: '',
        description: ''
    });

    useEffect(() => {
        fetchResources();
    }, []);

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
            await axios.post('http://localhost:5000/api/resources', formData, {
                headers: { 'x-auth-token': token }
            });
            fetchResources();
            setFormData({ name: '', type: 'Venue', institute: 'KSRCT', capacity: '', description: '' });
        } catch (err) {
            alert('Error creating resource');
        }
    };

    return (
        <div className="flex h-screen bg-slate-900">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto space-y-8">

                    {/* Add Resource Form */}
                    <div className="glass p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                        <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                            <span className="p-2 mr-3 rounded-lg bg-emerald-500/20 text-emerald-400">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                            </span>
                            Add New Resource
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Resource Name</label>
                                    <input type="text" name="name" placeholder="e.g. Seminar Hall A" value={formData.name} onChange={handleChange} required className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Type</label>
                                    <select name="type" value={formData.type} onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none appearance-none">
                                        <option value="Venue" className="bg-slate-800">Venue</option>
                                        <option value="Hall" className="bg-slate-800">Hall</option>
                                        <option value="Lab" className="bg-slate-800">Lab</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Institute</label>
                                    <input type="text" name="institute" placeholder="KSRCT" value={formData.institute} onChange={handleChange} required className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Capacity</label>
                                    <input type="number" name="capacity" placeholder="e.g. 100" value={formData.capacity} onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                                <textarea name="description" placeholder="Additional details..." value={formData.description} onChange={handleChange} rows="3" className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none"></textarea>
                            </div>
                            <button type="submit" className="btn-primary w-full md:w-auto px-8 py-3 text-base shadow-emerald-500/25 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700">
                                Add Resource
                            </button>
                        </form>
                    </div>

                    {/* Resources List */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {resources.map(r => (
                            <div key={r._id} className="glass p-6 rounded-2xl hover:bg-slate-800/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10 group border border-slate-700/50">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`p-3 rounded-xl ${r.type === 'Lab' ? 'bg-blue-500/20 text-blue-400' :
                                        r.type === 'Hall' ? 'bg-purple-500/20 text-purple-400' :
                                            'bg-emerald-500/20 text-emerald-400'
                                        }`}>
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                                    </div>
                                    <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-700 text-slate-300 border border-slate-600">
                                        {r.capacity ? `${r.capacity} Seats` : 'N/A'}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">{r.name}</h3>
                                <p className="text-sm text-slate-400 mb-1">{r.institute}</p>
                                <p className="text-sm text-slate-500 line-clamp-2">{r.description || 'No description available.'}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageResources;
