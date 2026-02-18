import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, Building, Eye, EyeOff } from 'lucide-react';

const Login = () => {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [institute, setInstitute] = useState('KSRCT');
    const [showPassword, setShowPassword] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleContinue = (e) => {
        e.preventDefault();
        setStep(2);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const res = await login(email, password, institute);
        if (res.success) {
            navigate('/dashboard');
        } else {
            setError(res.msg);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-violet-600/20 rounded-full blur-[120px]"></div>
            </div>

            <div className="max-w-md w-full space-y-8 glass p-10 rounded-2xl relative z-10 transition-all duration-500 ease-in-out">
                <div>
                    <div className="flex justify-center mb-4">
                        <div className="p-3 bg-gradient-to-br from-blue-500 to-violet-600 rounded-xl shadow-lg shadow-blue-500/30">
                            <Building className="h-8 w-8 text-white" />
                        </div>
                    </div>
                    <h2 className="mt-2 text-center text-3xl font-bold text-white tracking-tight">
                        {step === 1 ? 'Select Institute' : 'Welcome Back'}
                    </h2>
                    <p className="mt-2 text-center text-sm text-slate-400">
                        {step === 1 ? 'Choose your campus to continue' : `Sign in to ${institute}`}
                    </p>
                </div>

                {step === 1 ? (
                    <form className="mt-8 space-y-6" onSubmit={handleContinue}>
                        <div className="space-y-4">
                            <div className="relative group">
                                <Building className="absolute top-3.5 left-3 h-5 w-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                <select
                                    name="institute"
                                    required
                                    className="input-field block w-full pl-10 pr-3 py-3 border rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 transition-all outline-none appearance-none cursor-pointer"
                                    value={institute}
                                    onChange={(e) => setInstitute(e.target.value)}
                                >
                                    <option value="KSRCT" className="bg-slate-800">KSRCT</option>
                                    <option value="KSRCE" className="bg-slate-800">KSRCE</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-500">
                                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                                </div>
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                className="btn-primary w-full py-3.5 text-base shadow-blue-500/25"
                            >
                                Continue
                            </button>
                        </div>
                    </form>
                ) : (
                    <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                        <div className="space-y-4">
                            <div className="relative group">
                                <Mail className="absolute top-3.5 left-3 h-5 w-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                <input
                                    id="email-address"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    className="input-field block w-full pl-10 pr-3 py-3 border rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 transition-all outline-none"
                                    placeholder="Email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div className="relative group">
                                <Lock className="absolute top-3.5 left-3 h-5 w-5 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    autoComplete="current-password"
                                    required
                                    className="input-field block w-full pl-10 pr-10 py-3 border rounded-xl focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 transition-all outline-none"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-white transition-colors focus:outline-none"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <div className="flex flex-col space-y-3">
                            <button
                                type="submit"
                                className="btn-primary w-full py-3.5 text-base shadow-blue-500/25"
                            >
                                Sign in
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-sm text-slate-400 hover:text-white transition-colors"
                            >
                                Change Institute
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default Login;
