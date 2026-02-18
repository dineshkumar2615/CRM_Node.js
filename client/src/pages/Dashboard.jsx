import { useAuth } from '../context/AuthContext';
import AdminDashboard from './admin/AdminDashboard';
import FacultyDashboard from './faculty/FacultyDashboard';
import StudentDashboard from './student/StudentDashboard';

const Dashboard = () => {
    const { user } = useAuth();

    if (!user) return <div>Loading...</div>;

    switch (user.role) {
        case 'Admin':
        case 'Principal':
            return <AdminDashboard />;
        case 'Faculty':
            return <FacultyDashboard />;
        case 'Student':
            return <StudentDashboard />;
        default:
            return <div>Unknown Role</div>;
    }
};

export default Dashboard;
