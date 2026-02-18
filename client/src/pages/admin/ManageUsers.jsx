import { useState } from 'react';
import axios from 'axios';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';

const ManageUsers = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        userId: '',
        role: 'Student',
        designation: '',
        department: '',
        institute: 'KSRCT',
        phone: ''
    });
    const [msg, setMsg] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg('');
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/users', formData, {
                headers: { 'x-auth-token': token }
            });
            setMsg('User created successfully');
            setFormData({
                name: '', email: '', password: '', userId: '', role: 'Student',
                designation: '', department: '', institute: 'KSRCT', phone: ''
            });
        } catch (err) {
            alert('Error creating user');
        }
    };

    return (
        <div className="flex h-screen bg-slate-900">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-3xl mx-auto glass p-8 rounded-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-500"></div>
                    <h2 className="text-2xl font-bold mb-6 text-white flex items-center">
                        <span className="p-2 mr-3 rounded-lg bg-cyan-500/20 text-cyan-400">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path></svg>
                        </span>
                        Manage Users
                    </h2>

                    <div className="mb-8">
                        <h3 className="text-xl font-bold text-slate-200 mb-4">Create New User</h3>
                        {msg && <div className="bg-emerald-500/20 text-emerald-400 p-3 rounded-xl border border-emerald-500/20 mb-4 flex items-center"><svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>{msg}</div>}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Name</label>
                                    <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                                    <input type="email" name="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">User ID</label>
                                    <input type="text" name="userId" placeholder="ID Number" value={formData.userId} onChange={handleChange} required className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                                    <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Role</label>
                                    <select name="role" value={formData.role} onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none appearance-none">
                                        <option value="Student" className="bg-slate-800">Student</option>
                                        <option value="Faculty" className="bg-slate-800">Faculty</option>
                                        <option value="Admin" className="bg-slate-800">Admin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Phone</label>
                                    <input type="text" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Designation</label>
                                    <input type="text" name="designation" placeholder="e.g. HOD" value={formData.designation} onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">Department</label>
                                    <input type="text" name="department" placeholder="Department" value={formData.department} onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Institute</label>
                                <input type="text" name="institute" placeholder="Institute Name" value={formData.institute} onChange={handleChange} required className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                            </div>

                            <button type="submit" className="btn-primary w-full py-3.5 text-base shadow-cyan-500/25 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700">
                                Create User
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManageUsers;
