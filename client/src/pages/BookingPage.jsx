import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const BookingPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [faculty, setFaculty] = useState([]);
    const [resources, setResources] = useState([]);
    const [formData, setFormData] = useState({
        resource: '',
        startTime: '',
        endTime: '',
        purpose: '',
        forWhom: '',
        description: '',
        chiefGuest: '',
        coordinator: '',
        expectedAttendees: ''
    });

    useEffect(() => {
        const fetchFaculty = async () => {
            try {
                const token = localStorage.getItem('token');
                const resUsers = await axios.get('http://localhost:5000/api/users', { headers: { 'x-auth-token': token } });
                setFaculty(resUsers.data.filter(u =>
                    u.role === 'Faculty' &&
                    u.department === user.department &&
                    u.institute === user.institute
                ));
            } catch (err) {
                console.error(err);
            }
        };
        fetchFaculty();
    }, []);

    useEffect(() => {
        const fetchResources = async () => {
            try {
                const token = localStorage.getItem('token');
                let url = 'http://localhost:5000/api/resources';
                const params = [];
                if (formData.startTime && formData.endTime) {
                    params.push(`startTime=${formData.startTime}&endTime=${formData.endTime}`);
                }
                if (formData.expectedAttendees) {
                    params.push(`expectedAttendees=${formData.expectedAttendees}`);
                }
                if (params.length > 0) {
                    url += '?' + params.join('&');
                }
                const resResources = await axios.get(url, { headers: { 'x-auth-token': token } });
                setResources(resResources.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchResources();
    }, [formData.startTime, formData.endTime, formData.expectedAttendees]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/bookings', formData, {
                headers: { 'x-auth-token': token }
            });
            toast.success('Booking request sent successfully!');
            setTimeout(() => navigate('/dashboard'), 2000);
        } catch (err) {
            toast.error(err.response?.data?.msg || 'Error creating booking');
        }
    };

    return (
        <div className="flex h-screen bg-slate-900">
            <Sidebar role={user.role} />
            <div className="flex-1 ml-64 p-8 overflow-y-auto">
                <div className="max-w-3xl mx-auto glass p-8 rounded-2xl relative z-10">
                    <h2 className="text-3xl font-bold mb-8 text-white tracking-tight">Book a Venue</h2>

                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-6">
                        <p className="text-sm text-blue-400 flex items-center gap-2">
                            <span className="p-1 rounded bg-blue-500/20">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </span>
                            Select your date and time first to see available venues.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Start Time</label>
                                <input
                                    type="datetime-local"
                                    name="startTime"
                                    required
                                    onChange={(e) => {
                                        handleChange(e);
                                        setFormData(prev => ({ ...prev, resource: '' }));
                                    }}
                                    className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">End Time</label>
                                <input
                                    type="datetime-local"
                                    name="endTime"
                                    required
                                    onChange={(e) => {
                                        handleChange(e);
                                        setFormData(prev => ({ ...prev, resource: '' }));
                                    }}
                                    className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Expected Attendees</label>
                                <input
                                    type="number"
                                    name="expectedAttendees"
                                    min="1"
                                    value={formData.expectedAttendees}
                                    onChange={(e) => {
                                        handleChange(e);
                                        setFormData(prev => ({ ...prev, resource: '' }));
                                    }}
                                    placeholder="Number of people"
                                    className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div>
                                <label className={`block text-sm font-medium mb-2 ${!formData.startTime || !formData.endTime ? 'text-slate-500' : 'text-slate-300'}`}>
                                    Venue {!formData.startTime || !formData.endTime ? '(Select time first)' : ''}
                                </label>
                                <select
                                    name="resource"
                                    required
                                    value={formData.resource}
                                    disabled={!formData.startTime || !formData.endTime}
                                    onChange={handleChange}
                                    className={`input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none appearance-none ${(!formData.startTime || !formData.endTime) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <option value="" className="bg-slate-800">Select Venue</option>
                                    {resources.map(r => (
                                        <option key={r._id} value={r._id} disabled={r.isBooked} className={`${r.isBooked ? 'text-slate-500 italic' : 'bg-slate-800'}`}>
                                            {r.name} ({r.type}) - Capacity: {r.capacity || 'N/A'} {r.isBooked ? `- [Booked until ${new Date(r.bookedUntil).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}]` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Event Name</label>
                            <input type="text" name="purpose" required onChange={handleChange} placeholder="e.g. Workshop" className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">For Whom (Dept/Club/Etc)</label>
                            <input type="text" name="forWhom" onChange={handleChange} placeholder="e.g. CSE Dept" className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
                            <textarea name="description" onChange={handleChange} rows="3" placeholder="Additional details..." className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none"></textarea>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">Chief Guest (Optional)</label>
                            <input type="text" name="chiefGuest" onChange={handleChange} placeholder="Name" className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none" />
                        </div>

                        {user.role === 'Student' && (
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">Faculty Coordinator</label>
                                <select name="coordinator" required onChange={handleChange} className="input-field block w-full px-4 py-3 rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 outline-none appearance-none">
                                    <option value="" className="bg-slate-800">Select Coordinator</option>
                                    {faculty.map(f => (
                                        <option key={f._id} value={f._id} className="bg-slate-800">{f.name} ({f.department})</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={!formData.resource}
                            className={`btn-primary w-full py-3.5 text-base shadow-blue-500/25 mt-4 ${!formData.resource ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                        >
                            Submit Request
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default BookingPage;
