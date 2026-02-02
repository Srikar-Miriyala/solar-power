'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ForecastData {
    time: string;
    actual: number | null;
    predicted: number | null;
    lower: number | null;
    upper: number | null;
}

interface ForecastChartProps {
    data: ForecastData[];
}

export function ForecastChart({ data }: ForecastChartProps) {
    return (
        <div className="h-[400px] w-full eco-card p-8 bg-white">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h3 className="text-2xl font-serif text-slate-900 mb-1">Energy Forecast</h3>
                    <p className="text-slate-500 text-sm">Real-time production vs prediction</p>
                </div>
                <div className="flex gap-6">
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                        <span className="text-sm font-medium text-slate-600">Actual</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-emerald-200"></span>
                        <span className="text-sm font-medium text-slate-600">Predicted</span>
                    </div>
                </div>
            </div>

            <ResponsiveContainer width="100%" height="80%">
                <AreaChart data={data} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                    <defs>
                        <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#A7F3D0" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#A7F3D0" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis
                        dataKey="time"
                        stroke="#94a3b8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        dy={10}
                    />
                    <YAxis
                        stroke="#94a3b8"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        dx={-10}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#fff',
                            borderRadius: '16px',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)',
                            padding: '16px'
                        }}
                        itemStyle={{ fontSize: '13px', fontWeight: 500, color: '#1e293b' }}
                        cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                    />

                    <Area
                        type="monotone"
                        dataKey="predicted"
                        stroke="#6EE7B7"
                        strokeWidth={3}
                        strokeDasharray="4 4"
                        fillOpacity={1}
                        fill="url(#colorPredicted)"
                    />
                    <Area
                        type="monotone"
                        dataKey="actual"
                        stroke="#10B981"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorActual)"
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
