import { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const AdminComplaintsPage = () => {
    const { user } = useAuth();
    const [complaints, setComplaints] = useState([]);

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/complaints', {
                headers: { 'x-auth-token': token }
            });
            setComplaints(res.data);
        } catch (err) {
            console.error(err);
            toast.error('Failed to fetch complaints');
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/complaints/${id}`,
                { status },
                { headers: { 'x-auth-token': token } }
            );
            toast.success('Complaint status updated');
            fetchComplaints();
        } catch (err) {
            toast.error('Error updating status');
        }
    };

    return (
        <div className="flex h-screen bg-slate-900 border-l border-slate-800">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto glass p-8 rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 to-rose-500"></div>
                    <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                        <span className="p-2 mr-3 rounded-lg bg-pink-500/20 text-pink-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                        </span>
                        Manage Complaints
                    </h2>

                    <div className="space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar pr-2">
                        {(!complaints || complaints.length === 0) ? (
                            <div className="text-center py-10 text-slate-500">
                                <p>No complaints found.</p>
                            </div>
                        ) : (
                            <ul className="space-y-4">
                                {complaints.map((complaint) => (
                                    <li key={complaint._id} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <p className="font-medium text-slate-200">{complaint.description}</p>
                                                <div className="flex items-center mt-1 text-sm text-slate-400">
                                                    <span className="bg-slate-700/50 px-2 py-0.5 rounded text-xs mr-2 text-slate-300">{complaint.resource?.name}</span>
                                                    <span>By: {complaint.user?.name}</span>
                                                </div>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    Date: {new Date(complaint.date).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${complaint.status === 'Resolved' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                                                    }`}>
                                                    {complaint.status}
                                                </span>
                                                {complaint.status !== 'Resolved' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(complaint._id, 'Resolved')}
                                                        className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm transition-colors shadow-lg shadow-green-600/20"
                                                    >
                                                        Resolve
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminComplaintsPage;
