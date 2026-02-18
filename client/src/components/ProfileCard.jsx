import { User, Phone, Briefcase, Building } from 'lucide-react';

const ProfileCard = ({ user }) => {
    return (
        <div className="glass rounded-2xl p-8 relative overflow-hidden group hover:shadow-2xl transition-all duration-300">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <User className="w-32 h-32 text-white" />
            </div>

            <div className="flex items-center space-x-8 relative z-10">
                <div className="h-28 w-28 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-4xl font-bold text-white shadow-lg shadow-blue-500/30 overflow-hidden transform group-hover:scale-105 transition-transform duration-300">
                    {user.img ? (
                        <img src={user.img} alt={user.name} className="h-full w-full object-cover" />
                    ) : (
                        user.name.charAt(0)
                    )}
                </div>

                <div className="space-y-3">
                    <div>
                        <h2 className="text-3xl font-bold text-white tracking-tight">{user.name}</h2>
                        <p className="text-blue-400 font-medium tracking-wide">ID: {user.userId}</p>
                    </div>

                    <div className="flex flex-wrap gap-4 pt-2">
                        <div className="flex items-center px-4 py-2 rounded-lg bg-slate-800/50 text-sm text-slate-300 border border-slate-700/50">
                            <Briefcase className="h-4 w-4 mr-2 text-blue-400" />
                            {user.designation || user.role} {user.department && ` • ${user.department}`}
                        </div>
                        <div className="flex items-center px-4 py-2 rounded-lg bg-slate-800/50 text-sm text-slate-300 border border-slate-700/50">
                            <Building className="h-4 w-4 mr-2 text-violet-400" />
                            {user.institute}
                        </div>
                        <div className="flex items-center px-4 py-2 rounded-lg bg-slate-800/50 text-sm text-slate-300 border border-slate-700/50">
                            <Phone className="h-4 w-4 mr-2 text-pink-400" />
                            {user.phone}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileCard;
