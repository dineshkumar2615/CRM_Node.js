import React from 'react';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    PointElement,
    LineElement,
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    PointElement,
    LineElement
);

const AnalyticsCard = ({ title, type, data, options }) => {
    const hasData = data && data.datasets && data.datasets[0] && data.datasets[0].data.length > 0;

    return (
        <div className="glass p-6 rounded-2xl relative overflow-hidden h-full flex flex-col">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500/50 to-violet-500/50"></div>
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                {title}
            </h3>
            <div className="flex-1 min-h-[250px] flex items-center justify-center">
                {!hasData ? (
                    <div className="text-center">
                        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-700">
                            <span className="text-2xl">📊</span>
                        </div>
                        <p className="text-slate-500 text-sm font-medium">No data available yet</p>
                    </div>
                ) : type === 'pie' ? (
                    <Pie data={data} options={options} />
                ) : (
                    <Bar data={data} options={options} />
                )}
            </div>
        </div>
    );
};

export default AnalyticsCard;
