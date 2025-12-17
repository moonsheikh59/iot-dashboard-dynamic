import React, { useState, useEffect, useCallback, useRef } from 'react';

// --- CHARTING LIBRARY ---
const CHARTJS_CDN = "https://cdn.jsdelivr.net/npm/chart.js";
const CHARTJS_ADAPTER_CDN = "https://cdn.jsdelivr.net/npm/chartjs-adapter-date-fns/dist/chartjs-adapter-date-fns.bundle.min.js";

const API_BASE_URL = "http://127.0.0.1:8000/api"; // Your API Base URL

// --- ICONS ---
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const SettingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2.4l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l-.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2.4l.15.08a2 2 0 0 0 .73 2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>;
const SaveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>;
const ArrowDownIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>;
const ArrowUpIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>;
const MinusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const BellIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
const CogIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2.4l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l-.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2.4l.15.08a2 2 0 0 0 .73 2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>;


// --- WIDGET COMPONENTS ---

const GaugeWidget = ({ value, timestamp, unit, sensor, config }) => {
    const numericValue = Number(value) || 0;
    
    const min = sensor?.min_value ?? 0;
    const max = sensor?.max_value ?? 100;

    const clampedValue = Math.max(min, Math.min(max, numericValue));
    // Handle division by zero if min and max are the same
    const percentage = (max - min === 0) ? 0 : ((clampedValue - min) / (max - min)) * 100;
    
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    const colorMap = {
        'stroke-green-500': '#22c55e', 'fill-green-500': '#22c55e', 'text-green-500': '#22c55e',
        'stroke-yellow-500': '#eab308', 'fill-yellow-500': '#eab308', 'text-yellow-500': '#eab308',
        'stroke-red-500': '#ef4444', 'fill-red-500': '#ef4444', 'text-red-500': '#ef4444',
        'stroke-blue-500': '#3b82f6', 'fill-blue-500': '#3b82f6', 'text-blue-500': '#3b82f6',
        'stroke-purple-500': '#8b5cf6', 'fill-purple-500': '#8b5cf6', 'text-purple-500': '#8b5cf6',
        'stroke-indigo-400': '#818cf8', 'fill-indigo-500': '#6366f1', 'text-indigo-500': '#6366f1',
        'stroke-gray-400': '#9ca3af', 'fill-gray-400': '#9ca3af', 'text-gray-400': '#9ca3af',
    };
    
    const getActiveColorRanges = () => {
        if (config?.colorRanges && config.colorRanges.length > 0) {
            return config.colorRanges; // Use widget override
        }
        if (sensor?.legend_config?.gauge_ranges && sensor.legend_config.gauge_ranges.length > 0) {
            return sensor.legend_config.gauge_ranges; // Use sensor default
        }
        return []; // No legend
    };

    const colorRanges = getActiveColorRanges();

    const getActiveColor = () => {
        if (!colorRanges || colorRanges.length === 0) return colorMap['stroke-indigo-400'];
        const sortedRanges = [...colorRanges].sort((a, b) => a.max - b.max);
        const foundRange = sortedRanges.find(range => clampedValue <= range.max);
        const colorClass = foundRange ? foundRange.colorClass : 'stroke-indigo-400';
        return colorMap[colorClass] || '#818cf8';
    };
    
    const formattedTime = timestamp ? `${new Date(timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ${new Date(timestamp).toLocaleTimeString('en-US', { hour12: true, hour: 'numeric', minute: '2-digit', second: '2-digit' })}` : '...';

    return (
        <div className="bg-white dark:bg-gray-900 shadow-md rounded-xl p-4 flex flex-col items-center justify-between w-full h-full">
            <div className="relative flex items-center justify-center my-2 flex-grow">
                <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(229, 231, 235, 0.5)" strokeWidth="12" />
                    <circle
                        cx="60" cy="60" r={radius} fill="none"
                        stroke={getActiveColor()} strokeWidth="12"
                        strokeLinecap="round" strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-500 ease-in-out"
                    />
                </svg>
                <div className="absolute flex flex-col items-center">
                    <span className="text-3xl font-bold text-gray-800 dark:text-white">{numericValue.toFixed(1)}</span>
                    <span className="text-base text-gray-500 dark:text-gray-400">{unit}</span>
                </div>
            </div>
            <div className="w-full">
                <div className="flex flex-wrap justify-center gap-x-3 gap-y-1">
                    {(() => {
                        let lastMax = min; // Use the sensor's min value
                        return (colorRanges || []).sort((a, b) => a.max - b.max).map(range => {
                            const rangeText = `(${lastMax} - ${range.max})`;
                            lastMax = range.max;
                            return (
                                <div key={range.id || range.label} className="flex items-center space-x-1.5">
                                    <span className={`w-2.5 h-2.5 rounded-full`} style={{backgroundColor: colorMap[range.colorClass]}}></span>
                                    <span className="text-xs text-gray-500 dark:text-gray-400">{range.label} {rangeText}</span>
                                </div>
                            );
                        });
                    })()}
                </div>
                {timestamp && (
                    <div className="text-center text-xs text-gray-400 dark:text-gray-500 mt-3 flex items-center justify-center gap-1">
                        <ClockIcon />
                        <span>Updated: {formattedTime}</span>
                    </div>
                )}
            </div>
        </div>
    );
};

const ValueDisplayWidget = ({ value, timestamp, unit }) => {
    const formattedTime = timestamp ? `${new Date(timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ${new Date(timestamp).toLocaleTimeString('en-US', { hour12: true, hour: 'numeric', minute: '2-digit', second: '2-digit' })}` : '...';
    return (
        <div className="bg-white dark:bg-gray-900 shadow-md rounded-xl p-4 flex flex-col items-center justify-center w-full h-full">
            <div className="text-center">
                <span className="text-5xl lg:text-6xl font-bold text-gray-800 dark:text-white tracking-tighter">{(Number(value) || 0).toFixed(1)}</span>
                <span className="text-2xl text-gray-400 dark:text-gray-500 ml-2">{unit}</span>
            </div>
             {timestamp && (
                <div className="text-center text-xs text-gray-400 dark:text-gray-500 mt-3 flex items-center justify-center gap-1">
                    <ClockIcon />
                    <span>Updated: {formattedTime}</span>
                </div>
            )}
        </div>
    );
};

const ChartWidget = ({ sensor, config, unit, type = 'bar' }) => {
    const chartRef = useRef(null);
    const chartInstanceRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);
    const token = localStorage.getItem('token');
    const sensorId = sensor?.id;

    const colorMap = {
        'fill-green-500': 'rgba(34, 197, 94, 0.7)',
        'fill-yellow-500': 'rgba(234, 179, 8, 0.7)',
        'fill-red-500': 'rgba(239, 68, 68, 0.7)',
        'fill-blue-500': 'rgba(59, 130, 246, 0.7)',
        'fill-purple-500': 'rgba(139, 92, 246, 0.7)',
        'fill-indigo-500': 'rgba(99, 102, 241, 0.7)',
        'fill-gray-400': 'rgba(156, 163, 175, 0.7)',
        // Need to add stroke for the legend display
        'stroke-green-500': '#22c55e',
        'stroke-yellow-500': '#eab308',
        'stroke-red-500': '#ef4444',
        'stroke-blue-500': '#3b82f6',
        'stroke-purple-500': '#8b5cf6',
        'stroke-indigo-400': '#818cf8',	
        'stroke-gray-400': '#9ca3af',
    };
    const borderColorMap = {
        'fill-green-500': 'rgba(34, 197, 94, 1)',
        'fill-yellow-500': 'rgba(234, 179, 8, 1)',
        'fill-red-500': 'rgba(239, 68, 68, 1)',
        'fill-blue-500': 'rgba(59, 130, 246, 1)',
        'fill-purple-500': 'rgba(139, 92, 246, 1)',
        'fill-indigo-500': 'rgba(99, 102, 241, 1)',
        'fill-gray-400': 'rgba(156, 163, 175, 1)',
    };

    const getActiveColorRanges = () => {
        if (config?.barColorRanges && config.barColorRanges.length > 0) {
            return config.barColorRanges; // Use widget override
        }
        if (sensor?.legend_config?.bar_ranges && sensor.legend_config.bar_ranges.length > 0) {
            return sensor.legend_config.bar_ranges; // Use sensor default
        }
        return [];
    };
    
    const barColorRanges = getActiveColorRanges();

    const getBarColor = (value, map) => {
        const numericValue = Number(value) || 0;
        const ranges = barColorRanges;
        if (ranges.length === 0) return map['fill-indigo-500'];
        const sortedRanges = [...ranges].sort((a, b) => a.max - b.max);
        const foundRange = sortedRanges.find(range => numericValue <= range.max);
        const colorClass = foundRange ? foundRange.colorClass : 'fill-indigo-500';
        return map[colorClass];
    };
    
    useEffect(() => {
        const loadScriptsAndRender = () => {
            if (window.Chart) {
                fetchAndRenderChart();
                return;
            }
            const script = document.createElement('script');
            script.src = CHARTJS_CDN;
            script.onload = () => {
                const adapterScript = document.createElement('script');
                adapterScript.src = CHARTJS_ADAPTER_CDN;
                adapterScript.onload = fetchAndRenderChart;
                document.head.appendChild(adapterScript);
            };
            document.head.appendChild(script);
        };

        const fetchAndRenderChart = async () => {
            if (!sensorId || !config.timeframe || !token || !window.Chart || !chartRef.current) return;
            setIsLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/sensors/${sensorId}/trend/${config.timeframe}`, {
                    headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                });
                if (!response.ok) throw new Error('Failed to fetch trend data');
                const trendData = await response.json();

                if (chartInstanceRef.current) chartInstanceRef.current.destroy();
                
                const ctx = chartRef.current.getContext('2d');
                const gradient = ctx.createLinearGradient(0, 0, 0, chartRef.current.offsetHeight);
                gradient.addColorStop(0, 'rgba(99, 102, 241, 0.5)');
                gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');


                const chartData = {
                    labels: trendData.map(d => new Date(d.timestamp)),
                    datasets: [{
                        label: `Value (${unit})`,
                        data: trendData.map(d => ({ x: new Date(d.timestamp), y: Number(d.value.value) })),
                    }]
                };
                
                if (type === 'bar') {
                    chartData.datasets[0].backgroundColor = trendData.map(d => getBarColor(d.value.value, colorMap));
                    chartData.datasets[0].borderColor = trendData.map(d => getBarColor(d.value.value, borderColorMap));
                    chartData.datasets[0].borderWidth = 2;
                    chartData.datasets[0].borderRadius = 4;
                } else { // line chart styles
                    chartData.datasets[0].borderColor = '#6366f1';
                    chartData.datasets[0].backgroundColor = gradient;
                    chartData.datasets[0].pointBackgroundColor = '#6366f1';
                    chartData.datasets[0].pointBorderColor = '#fff';
                    chartData.datasets[0].pointHoverRadius = 7;
                    chartData.datasets[0].pointHoverBorderWidth = 2;
                    chartData.datasets[0].fill = true;
                    chartData.datasets[0].tension = 0.4;
                }

                const dateTitle = (trendData.length > 1)
                    ? `${new Date(trendData[0].timestamp).toLocaleString()} - ${new Date(trendData[trendData.length - 1].timestamp).toLocaleString()}`
                    : `Last ${config.timeframe} hours`;

                chartInstanceRef.current = new window.Chart(chartRef.current, {
                    type,
                    data: chartData,
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        scales: {	
                            y: { beginAtZero: false, ticks: { color: '#9ca3af' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } },
                            x: {	
                                type: 'time',	
                                ticks: { color: '#9ca3af', major: { enabled: true }, maxRotation: 0, autoSkip: true, },	
                                grid: { display: false },	
                                time: {
                                    tooltipFormat: 'MMM dd, yyyy, h:mm a',
                                    displayFormats: { hour: 'h a', day: 'MMM d' }
                                }	
                            }
                        },
                        plugins: {	
                            legend: { display: false },	
                            tooltip: {	
                                displayColors: false,
                                backgroundColor: '#1f2937',
                                titleFont: { size: 14, weight: 'bold' },
                                bodyFont: { size: 12 },
                                cornerRadius: 4,
                                padding: 10,
                            },
                            title: {
                                display: true,
                                text: dateTitle,
                                position: 'bottom',
                                align: 'end',
                                color: '#9ca3af',
                                font: { size: 12 }
                            }
                        }
                    }
                });

            } catch (error) { console.error("Error fetching/rendering chart:", error); }
            finally { setIsLoading(false); }
        };
        
        loadScriptsAndRender();
        return () => { if (chartInstanceRef.current) chartInstanceRef.current.destroy(); };
    }, [sensorId, config.timeframe, token, unit, type, sensor]); // `sensor` contains the legend

    return (
        <div className="bg-white dark:bg-gray-900 shadow-md rounded-xl p-4 flex flex-col w-full h-full">
            <div className="flex-grow flex items-center justify-center pt-2 relative">
                {isLoading && <div className="absolute inset-0 flex items-center justify-center text-gray-400">Loading Chart...</div>}
                <canvas ref={chartRef}></canvas>
            </div>
             {type === 'bar' && <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 pt-2">
                {(() => {
                    let lastMax = 0; // Assuming 0 as the base for chart legends
                    return (barColorRanges || []).sort((a, b) => a.max - b.max).map(range => {
                        const rangeText = `(${lastMax} - ${range.max})`;
                        lastMax = range.max;
                        return (
                            <div key={range.id || range.label} className="flex items-center space-x-1.5">
                                {/* Use colorMap here, it knows how to handle fill- classes */}
                                <span className={`w-2.5 h-2.5 rounded-full`} style={{backgroundColor: colorMap[range.colorClass]}}></span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">{range.label} {rangeText}</span>
                            </div>
                        );
                    });
                })()}
            </div>}
        </div>
    );
};

const RawDataWidget = ({ sensorId, unit }) => {
    const [tableData, setTableData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pagination, setPagination] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const token = localStorage.getItem('token');

    const fetchTableData = useCallback(async (page) => {
        if (!sensorId || !token) return;
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/sensors/${sensorId}/all-data?page=${page}`, {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });
            if (!response.ok) throw new Error('Failed to fetch raw data');
            const data = await response.json();
            setTableData(data.data);
            setPagination({
                currentPage: data.current_page, lastPage: data.last_page,
                total: data.total, from: data.from, to: data.to,
            });
        } catch (error) { console.error("Error fetching raw data:", error); }
        finally { setIsLoading(false); }
    }, [sensorId, token]);

    useEffect(() => { fetchTableData(currentPage); }, [fetchTableData, currentPage]);

    return (
        <div className="bg-white dark:bg-gray-900 shadow-md rounded-xl p-4 flex flex-col w-full h-full">
            <div className="flex-grow overflow-y-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400 sticky top-0">
                        <tr>
                            <th scope="col" className="px-4 py-2">Timestamp</th>
                            <th scope="col" className="px-4 py-2 text-right">Value ({unit})</th>
                        </tr>
                    </thead>
                    <tbody>
                         {isLoading ? ( <tr><td colSpan="2" className="text-center p-4">Loading Data...</td></tr>
                         ) : tableData.length === 0 ? ( <tr><td colSpan="2" className="text-center p-4">No data available.</td></tr>
                         ) : ( tableData.map((d) => ( <tr key={d.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-4 py-2">{new Date(d.timestamp).toLocaleString()}</td>
                                <td className="px-4 py-2 text-right font-medium">{Number(d.value.value).toFixed(2)}</td></tr> )))}
                    </tbody>
                </table>
            </div>
            <div className="flex justify-between items-center pt-3 text-sm text-gray-500 dark:text-gray-400">
                <span>Showing {pagination.from || 0} to {pagination.to || 0} of {pagination.total || 0}</span>
                <div className="inline-flex mt-2 xs:mt-0">
                    <button onClick={() => setCurrentPage(p => p - 1)} disabled={pagination.currentPage === 1 || isLoading} className="px-4 py-2 text-sm font-medium text-white bg-gray-800 rounded-l hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"> Prev </button>
                    <button onClick={() => setCurrentPage(p => p + 1)} disabled={pagination.currentPage === pagination.lastPage || isLoading} className="px-4 py-2 text-sm font-medium text-white bg-gray-800 border-0 border-l border-gray-700 rounded-r hover:bg-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"> Next </button>
                </div>
            </div>
        </div>
    );
};

const SummaryWidget = ({ sensorId, unit, config }) => {
    const [summary, setSummary] = useState({ min: 0, max: 0, avg: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchSummary = async () => {
            if (!sensorId || !config.timeframe || !token) return;
            setIsLoading(true);
            try {
                 const response = await fetch(`${API_BASE_URL}/sensors/${sensorId}/summary?timeframe=${config.timeframe}`, {
                    headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
                });
                 if (!response.ok) throw new Error('Failed to fetch summary data');
                const data = await response.json();
                setSummary({ min: data.min || 0, max: data.max || 0, avg: data.avg || 0 });
            } catch(error) { console.error("Error fetching summary:", error); }
            finally { setIsLoading(false); }
        };
        fetchSummary();
    }, [sensorId, config.timeframe, token]);

    return (
        <div className="bg-white dark:bg-gray-900 shadow-md rounded-xl p-4 flex flex-col justify-between w-full h-full">
            {isLoading ? <div className="flex items-center justify-center h-full text-gray-400">Loading Summary...</div> :
            (<>
            <div className="flex items-start justify-between space-x-4">
                <div className="text-center flex-1">
                    <p className="text-sm text-gray-400">Min</p>
                    <p className="text-2xl font-bold text-blue-400 flex items-center justify-center"><ArrowDownIcon /> {(+summary.min).toFixed(1)}</p>
                </div>
                <div className="text-center flex-1">
                     <p className="text-sm text-gray-400">Max</p>
                     <p className="text-2xl font-bold text-red-400 flex items-center justify-center"><ArrowUpIcon/> {(+summary.max).toFixed(1)}</p>
                </div>
                 <div className="text-center flex-1">
                     <p className="text-sm text-gray-400">Avg</p>
                    <p className="text-2xl font-bold text-green-400 flex items-center justify-center"><MinusIcon/> {(+summary.avg).toFixed(1)}</p>
                </div>
            </div>
             <p className="text-center text-xs text-gray-500 mt-4">Based on last {config.timeframe} hours</p>
            </>)}
        </div>
    );
}

const Widget = ({ widget, sensor, onEdit }) => {
    const renderContent = () => {
        if (!sensor) return <div className="text-yellow-400 p-4">Sensor not found</div>;
        
        const displayValue = sensor?.value?.value;	
        const timestamp = sensor?.value?.timestamp;

        switch (widget.widgetType) {
            case 'gauge': return <GaugeWidget value={displayValue} timestamp={timestamp} unit={sensor.unit} sensor={sensor} config={widget.config} />;
            case 'value': return <ValueDisplayWidget value={displayValue} timestamp={timestamp} unit={sensor.unit} />;
            case 'bar-chart': return <ChartWidget sensor={sensor} config={widget.config} unit={sensor.unit} type="bar" />;
            case 'line-chart': return <ChartWidget sensor={sensor} config={widget.config} unit={sensor.unit} type="line" />;
            case 'raw-data': return <RawDataWidget sensorId={widget.sensorId} unit={sensor.unit} />;
            case 'summary': return <SummaryWidget sensorId={widget.sensorId} unit={sensor.unit} config={widget.config} />;
            default: return <div>Unknown widget type</div>;
        }
    };
    const gridStyles = { gridColumn: `span ${widget.layout.w}`, gridRow: `span ${widget.layout.h}` };
    return (
        <div className="bg-transparent rounded-xl flex flex-col transition-all duration-300 relative" style={gridStyles}>
            <div className="w-full flex justify-between items-center px-4 pt-3 pb-2 absolute top-0 left-0 z-10">
                <h3 className="font-semibold text-gray-200 truncate">{widget.config.title}</h3>
                <button onClick={() => onEdit(widget)} className="text-gray-400 hover:text-white transition-colors p-1 rounded-full"><SettingsIcon /></button>
            </div>
            <div className="flex-grow w-full h-full pt-12">{renderContent()}</div>
        </div>
    );
};

// --- HELPER COMPONENT ---
// --- FIX: Wrap LegendEditor in React.memo to prevent re-renders ---
const LegendEditor = React.memo(({ ranges, onRangeChange, onAddRange, onRemoveRange, type }) => {
    const colorOptions = {
        gauge: [
            { label: 'Green', value: 'stroke-green-500' },
            { label: 'Yellow', value: 'stroke-yellow-500' },
            { label: 'Red', value: 'stroke-red-500' },
            { label: 'Blue', value: 'stroke-blue-500' },
            { label: 'Purple', value: 'stroke-purple-500' },
            { label: 'Gray', value: 'stroke-gray-400' },
        ],
        bar: [
            { label: 'Green', value: 'fill-green-500' },
            { label: 'Yellow', value: 'fill-yellow-500' },
            { label: 'Red', value: 'fill-red-500' },
            { label: 'Blue', value: 'fill-blue-500' },
            { label: 'Purple', value: 'fill-purple-500' },
            { label: 'Gray', value: 'fill-gray-400' },
        ]
    };

    return (
        <div className="space-y-2">
            {ranges.map((range, index) => (
                <div key={range.id} className="grid grid-cols-12 gap-2 items-center">
                    <input	
                        placeholder="Label"	
                        value={range.label}	
                        onChange={(e) => onRangeChange(index, 'label', e.target.value)}	
                        className="col-span-4 bg-gray-700 rounded px-2 py-1 text-sm text-white"
                    />
                    <span className="text-center col-span-2 text-gray-400 text-sm">up to</span>
                    <input	
                        type="number"	
                        placeholder="Max"	
                        value={range.max}	
                        onChange={(e) => onRangeChange(index, 'max', +e.target.value)}	
                        className="col-span-3 bg-gray-700 rounded px-2 py-1 text-sm text-white"
                    />
                    <select	
                        value={range.colorClass}	
                        onChange={(e) => onRangeChange(index, 'colorClass', e.target.value)}	
                        className="col-span-2 bg-gray-700 rounded px-2 py-1 text-sm text-white"
                    >
                        {colorOptions[type].map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                    <button	
                        onClick={() => onRemoveRange(index)}	
                        className="col-span-1 text-red-500 hover:text-red-400 flex items-center justify-center"
                    >
                        &times;
                    </button>
                </div>
            ))}
            <button onClick={onAddRange} className="mt-2 text-sm text-indigo-400 hover:text-indigo-300">+ Add Range</button>
        </div>
    );
});


const WidgetConfigModal = ({ isOpen, onClose, onSave, onDelete, sensors, widgetToEdit }) => {
    // Store a local, stable copy of sensors
    const [localSensors, setLocalSensors] = useState(sensors);
    
    const isEditMode = !!widgetToEdit;
    const [title, setTitle] = useState('');
    const [widgetType, setWidgetType] = useState('value');
    const [sensorId, setSensorId] = useState('');
    const [width, setWidth] = useState(4);
    const [height, setHeight] = useState(4);
    
    const [overrideLegend, setOverrideLegend] = useState(false);

    const [colorRanges, setColorRanges] = useState([]);
    const [barColorRanges, setBarColorRanges] = useState([]);
    const [timeframe, setTimeframe] = useState(24);
    
    const getSensorDefaults = useCallback((sensorId) => {
        // Use localSensors
        const sensor = localSensors.find(s => s.id === Number(sensorId));
        return {
            gauge: sensor?.legend_config?.gauge_ranges || [],
            bar: sensor?.legend_config?.bar_ranges || []
        };
    }, [localSensors]); // Depend on localSensors

    // --- FIX: USECALLBACK HANDLERS with functional updates ---
    const handleColorRangeChange = useCallback((index, field, value) => {
        setColorRanges(currentRanges =>	
            currentRanges.map((item, i) => {
                if (i !== index) return item;
                return { ...item, [field]: value };
            })
        );
    }, []); // Empty dependency array, setter function handles current state

    const handleAddColorRange = useCallback(() => {
        setColorRanges(currentRanges => [
            ...currentRanges,
            { id: crypto.randomUUID(), label: '', max: 0, colorClass: 'stroke-gray-400' }
        ]);
    }, []);

    const handleRemoveColorRange = useCallback((index) => {
        setColorRanges(currentRanges => currentRanges.filter((_, i) => i !== index));
    }, []);

    const handleBarColorRangeChange = useCallback((index, field, value) => {
        setBarColorRanges(currentRanges =>	
            currentRanges.map((item, i) => {
                if (i !== index) return item;
                return { ...item, [field]: value };
            })
        );
    }, []);

    const handleAddBarColorRange = useCallback(() => {
        setBarColorRanges(currentRanges => [
            ...currentRanges,
            { id: crypto.randomUUID(), label: '', max: 0, colorClass: 'fill-gray-400' }
        ]);
    }, []);

    const handleRemoveBarColorRange = useCallback((index) => {
        setBarColorRanges(currentRanges => currentRanges.filter((_, i) => i !== index));
    }, []);
    // --- END FIX ---


    useEffect(() => {
        if (isOpen) {
            // When modal opens, capture the *current* sensors prop
            setLocalSensors(sensors);	
            
            // Re-define getSensorDefaults for this one-time setup
            // because the state update is async
            const getDefaults = (sId) => {
                const sensor = sensors.find(s => s.id === Number(sId));
                return {
                    gauge: sensor?.legend_config?.gauge_ranges || [],
                    bar: sensor?.legend_config?.bar_ranges || []
                };
            };

            if (isEditMode) {
                const hasLocalLegend = widgetToEdit.config.colorRanges || widgetToEdit.config.barColorRanges;
                setOverrideLegend(!!hasLocalLegend);

                setTitle(widgetToEdit.config.title);
                setWidgetType(widgetToEdit.widgetType);
                setSensorId(widgetToEdit.sensorId);
                setWidth(widgetToEdit.layout.w);
                setHeight(widgetToEdit.layout.h);
                
                // Use the local `getDefaults`
                const defaults = getDefaults(widgetToEdit.sensorId);
                setColorRanges((widgetToEdit.config.colorRanges || defaults.gauge || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
                setBarColorRanges((widgetToEdit.config.barColorRanges || defaults.bar || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
                
                setTimeframe(widgetToEdit.config.timeframe || 24);
            } else {	
                const firstSensorId = sensors && sensors.length > 0 ? sensors[0].id : '';
                // Use the local `getDefaults`
                const defaults = getDefaults(firstSensorId);

                setTitle('');
                setWidgetType('value');
                setSensorId(firstSensorId);
                setWidth(4);
                setHeight(4);
                
                setOverrideLegend(false);	
                setColorRanges((defaults.gauge || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
                setBarColorRanges((defaults.bar || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
                setTimeframe(24);
            }
        }
    }, [isOpen, isEditMode, widgetToEdit]); // <-- FIX: REMOVED `sensors` from dependency array

    useEffect(() => {
        // This effect still needs to run if sensorId or overrideLegend changes
        // but it should use the stable `getSensorDefaults`
        if (isOpen && !overrideLegend) {
            const defaults = getSensorDefaults(sensorId);
            setColorRanges((defaults.gauge || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
            setBarColorRanges((defaults.bar || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
        }
    }, [sensorId, overrideLegend, isOpen, getSensorDefaults]);


    if (!isOpen) return null;
    
    const handleSubmit = () => {
        if (!title || !widgetType || !sensorId) { alert('Please fill out all required fields.'); return; }
        let config = { title };
        
        if (overrideLegend) {
            if (widgetType === 'gauge') config.colorRanges = colorRanges.map(({ id, ...rest }) => rest);
            if (widgetType === 'bar-chart') config.barColorRanges = barColorRanges.map(({ id, ...rest }) => rest);
        } else {
            config.colorRanges = null;
            config.barColorRanges = null;
        }
        
        if (widgetType === 'bar-chart') config.timeframe = timeframe;
        if (widgetType === 'line-chart' || widgetType === 'summary') config.timeframe = timeframe;
        
        onSave({ id: isEditMode ? widgetToEdit.id : `widget-${Date.now()}`, widgetType, sensorId: Number(sensorId), config, layout: { w: Number(width), h: Number(height) } });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg p-6 overflow-y-auto max-h-full">
                <h2 className="text-2xl font-bold text-white mb-4">{isEditMode ? 'Edit Widget' : 'Add New Widget'}</h2>
                <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-gray-300 mb-1">Widget Title</label><input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500"/></div>
                    <div><label className="block text-sm font-medium text-gray-300 mb-1">Widget Type</label><select value={widgetType} onChange={(e) => setWidgetType(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500"><option value="value">Value Display</option><option value="gauge">Gauge</option><option value="summary">Summary</option><option value="line-chart">Line Chart</option><option value="bar-chart">Bar Chart</option><option value="raw-data">Raw Data Table</option></select></div>
                    <div><label className="block text-sm font-medium text-gray-300 mb-1">Data Sensor</label><select value={sensorId} onChange={(e) => setSensorId(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500">
                        {/* Use localSensors to render options */}
                        {(localSensors || []).map(sensor => (<option key={sensor.id} value={sensor.id}>{sensor.name} ({sensor.unit})</option>))}
                        </select></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-gray-300 mb-1">Width (Cols)</label><input type="number" min="1" max="12" value={width} onChange={(e) => setWidth(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white"/></div>
                        <div><label className="block text-sm font-medium text-gray-300 mb-1">Height (Rows)</label><input type="number" min="1" max="12" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white"/></div>
                    </div>

                    {(widgetType === 'bar-chart' || widgetType === 'line-chart' || widgetType === 'summary') && ( <div><label className="block text-sm font-medium text-gray-300 mb-1">Timeframe</label><select value={timeframe} onChange={(e) => setTimeframe(Number(e.target.value))} className="w-full bg-gray-700 rounded-md px-3 py-2 text-white"><option value={12}>Last 12 Hours</option><option value={24}>Last 24 Hours</option><option value="168">Last 7 Days (168h)</option></select></div> )}
                    
                    {(widgetType === 'gauge' || widgetType === 'bar-chart') && (
                        <div className="space-y-3 p-3 bg-gray-900/50 rounded-md">
                            <div className="flex items-center">
                                <input	
                                    id="overrideLegend"
                                    type="checkbox"
                                    checked={overrideLegend}
                                    onChange={(e) => setOverrideLegend(e.target.checked)}
                                    className="h-4 w-4 text-indigo-600 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500"
                                />
                                <label htmlFor="overrideLegend" className="ml-2 block text-sm font-medium text-gray-300">
                                    Override default sensor legend
                                </label>
                            </div>

                            {!overrideLegend && (
                                <p className="text-xs text-gray-500 text-center py-2">
                                    This widget will use the default legend defined in "Sensor Settings".
                                </p>
                            )}
                            
                            {overrideLegend && widgetType === 'gauge' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Gauge Color Ranges</label>
                                    <LegendEditor	
                                        ranges={colorRanges}
                                        onRangeChange={handleColorRangeChange}
                                        onAddRange={handleAddColorRange}
                                        onRemoveRange={handleRemoveColorRange}
                                        type="gauge"
                                    />
                                </div>
                            )}
                            
                            {overrideLegend && widgetType === 'bar-chart' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Bar Color Ranges</label>
                                     <LegendEditor	
                                        ranges={barColorRanges}
                                        onRangeChange={handleBarColorRangeChange}
                                        onAddRange={handleAddBarColorRange}
                                        onRemoveRange={handleRemoveBarColorRange}
                                        type="bar"
                                    />
                                </div>
                            )}
                        </div>
                    )}

                </div>
                <div className="mt-6 flex justify-between items-center">
                    <div>{isEditMode && (<button onClick={() => { if(window.confirm(`Delete "${widgetToEdit.config.title}"?`)) { onDelete(widgetToEdit.id); onClose(); } }} className="px-4 py-2 bg-red-800 text-white rounded-md hover:bg-red-700">Delete Widget</button>)}</div>
                    <div className="space-x-3"><button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500">Cancel</button><button onClick={handleSubmit} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-500">{isEditMode ? 'Update Widget' : 'Add Widget'}</button></div>
                </div>
            </div>
        </div>
    );
};

// --- ALERTS MODAL ---

/**
 * Extracts unique legend labels from the sensor's configured ranges (gauge and bar).
 * @param {object} sensor The selected device sensor object.
 * @returns {Array<string>} An array of unique legend labels (e.g., ["Good", "Warning", "Danger"]).
 */
const getAvailableLegendLabels = (sensor) => {
    const legendConfig = sensor?.legend_config;
    if (!legendConfig) return [];

    const allRanges = [
        ...(legendConfig.gauge_ranges || []),
        ...(legendConfig.bar_ranges || [])
    ];

    // Extract unique labels
    const labels = new Set();
    allRanges.forEach(range => {
        if (range.label) {
            labels.add(range.label);
        }
    });

    return Array.from(labels);
};

/**
 * Formats the alert description based on the new legend_label structure.
 * @param {object} alert The alert rule object from the API.
 * @returns {string} The formatted description.
 */
const formatAlertDescription = (alert) => {
    const label = alert.legend_label || 'N/A';
    const duration = alert.duration_minutes || 0;
    
    // Assuming the alert means the value is currently *in* or *out of* the range defined by the label.
    return (
        <>
            Alert if sensor enters the state: <span className="font-semibold text-indigo-400">"{label}"</span> for more than <span className="font-semibold text-indigo-400">{duration} minutes</span>.
        </>
    );
};


const AlertsModal = ({ isOpen, onClose, device, token }) => {
    // --- FIX: Store a local, stable copy of the device ---
    const [localDevice, setLocalDevice] = useState(device);
    
    const [selectedSensorId, setSelectedSensorId] = useState('');
    const [alerts, setAlerts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    // Form state: now uses legendLabel instead of condition/threshold
    const [legendLabel, setLegendLabel] = useState('');
    const [durationMinutes, setDurationMinutes] = useState('5');
    
    // --- FIX: Use localDevice to find the sensor ---
    const selectedSensor = localDevice.sensors.find(s => s.id === Number(selectedSensorId));
    const availableLabels = getAvailableLegendLabels(selectedSensor);


    useEffect(() => {
        // --- FIX: This effect now *only* runs when the modal opens ---
        if (isOpen) {
            // 1. Capture the freshest device prop
            setLocalDevice(device);
            
            // 2. Set the sensor ID using the fresh device prop
            if (device.sensors.length > 0) {
                const firstSensorId = device.sensors[0].id;
                // Use the existing selectedSensorId if it's still valid, otherwise default to the first
                const existing = device.sensors.find(s => s.id === Number(selectedSensorId));
                
                if (!existing) {
                    setSelectedSensorId(firstSensorId);
                } else if (!selectedSensorId) {
                    // Only set if it hasn't been set yet
                    setSelectedSensorId(firstSensorId); 
                }
                // If it *is* existing and valid, we just let it be.
            }
        }
    }, [isOpen, device]); // <-- FIX: Runs only when `isOpen` or `device` (on open) changes
    
    useEffect(() => {
        // When availableLabels changes (due to new sensor selection or refresh)
        if (availableLabels.length > 0 && !availableLabels.includes(legendLabel)) {
            setLegendLabel(availableLabels[0]);
        } else if (availableLabels.length === 0) {
            setLegendLabel('');
        }
    }, [availableLabels, legendLabel]);


    const fetchAlerts = useCallback(async (sensorId) => {
        if (!sensorId || !token) return;
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/sensors/${sensorId}/alerts`, {
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });
            if (!response.ok) throw new Error('Failed to fetch alerts.');
            const data = await response.json();
            setAlerts(data);
        } catch (error) {
            console.error(error);
            setAlerts([]); // Clear old alerts
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (isOpen && selectedSensorId) {
            fetchAlerts(selectedSensorId);
        }
    }, [isOpen, selectedSensorId, fetchAlerts]);


    const handleAddAlert = async (e) => {
        e.preventDefault();
        if (!selectedSensorId || !legendLabel || durationMinutes === '') {
            // Using the standard browser alert for immediate feedback
            alert('Please select a legend range and duration for the alert.');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/sensors/${selectedSensorId}/alerts`, {
                method: 'POST',
                headers: {	
                    'Authorization': `Bearer ${token}`,	
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    // Send the legend label, not condition/threshold
                    legend_label: legendLabel,
                    duration_minutes: Number(durationMinutes)
                })
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Failed to create alert due to server error.' }));
                throw new Error(errorData.message || 'Failed to create alert.');
            }
            // Reset form and refetch alerts for the current sensor
            setLegendLabel(availableLabels[0] || '');
            setDurationMinutes('5');
            fetchAlerts(selectedSensorId);
        } catch (error) {
            console.error(error);
            alert(`Error: ${error.message}`);
        }
    };

    const handleDeleteAlert = async (alertId) => {
        // Replace window.confirm with a non-blocking UI in a production app if needed, 
        // but for this environment, we stick to the required behavior of no custom modals.
        if (!window.confirm("Are you sure you want to delete this alert rule?")) return;
        try {
            const response = await fetch(`${API_BASE_URL}/alerts/${alertId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }
            });
            if (!response.ok) throw new Error('Failed to delete alert.');
            fetchAlerts(selectedSensorId); // Refresh the list
        } catch (error) {
            console.error(error);
            alert('Could not delete the alert.');
        }
    };
    
    if (!isOpen) return null;


    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl p-6 overflow-y-auto max-h-full">
                <div className="flex justify-between items-center mb-4">
                     <h2 className="text-2xl font-bold text-white">Manage Alerts</h2>
                     <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl leading-none">&times;</button>
                </div>

                {/* Sensor Selector */}
                 <div>
                     <label className="block text-sm font-medium text-gray-300 mb-1">Select Sensor to Manage</label>
                     <select value={selectedSensorId} onChange={e => setSelectedSensorId(e.target.value)} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500">
                         {/* --- FIX: Use localDevice to render options --- */}
                         {localDevice.sensors.map(sensor => <option key={sensor.id} value={sensor.id}>{sensor.name}</option>)}
                     </select>
                 </div>

                {/* Add New Alert Form */}
                <form onSubmit={handleAddAlert} className="mt-6 p-4 bg-gray-900/50 rounded-lg">
                    <h3 className="font-semibold text-white mb-3">Create New Alert Rule</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="md:col-span-2">
                             <label className="text-sm text-gray-400 block mb-1">Alert Condition (Legend Range)</label>
                             <select 
                                value={legendLabel} 
                                onChange={e => setLegendLabel(e.target.value)} 
                                className="w-full bg-gray-700 rounded-md px-2 py-2 text-white text-sm"
                                disabled={availableLabels.length === 0}
                            >
                                {availableLabels.length > 0 ? (
                                    availableLabels.map(label => (
                                        <option key={label} value={label}>{label} Range</option>
                                    ))
                                ) : (
                                    <option value="">No Legends Configured</option>
                                )}
                             </select>
                             {availableLabels.length === 0 && (
                                <p className="text-xs text-red-400 mt-1">No legend ranges found for this sensor. Please configure them in "Sensor Settings".</p>
                             )}
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 block mb-1">For more than</label>
                            <div className="flex items-center gap-2">
                                <input type="number" value={durationMinutes} onChange={e => setDurationMinutes(e.target.value)} required className="w-full bg-gray-700 rounded-md px-2 py-2 text-white text-sm" />
                                <span className="text-gray-400 text-sm">min</span>
                            </div>
                        </div>
                        <button type="submit" disabled={availableLabels.length === 0} className="bg-indigo-600 text-white rounded-md py-2 font-semibold hover:bg-indigo-500 transition-colors h-full disabled:bg-gray-500">Add Rule</button>
                    </div>
                </form>

                {/* Existing Alerts List */}
                <div className="mt-6">
                    <h3 className="font-semibold text-white mb-2">Active Rules for {selectedSensor?.name}</h3>
                    <div className="space-y-2">
                        {isLoading && <p className="text-gray-400">Loading alerts...</p>}
                        {!isLoading && alerts.length === 0 && <p className="text-gray-500 text-sm text-center py-4">No alert rules have been created for this sensor yet.</p>}
                        {!isLoading && alerts.map(alert => (
                            <div key={alert.id} className="bg-gray-700 rounded-md p-3 flex justify-between items-center">
                                <p className="text-gray-300 text-sm">
                                    {formatAlertDescription(alert)}
                                </p>
                                <button onClick={() => handleDeleteAlert(alert.id)} className="text-red-500 hover:text-red-400 p-1"><TrashIcon /></button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
};

const SensorSettingsModal = ({ isOpen, onClose, device, token, onSettingsSaved }) => {
    // We'll store a local, stable copy of the device sensors
    const [localDevice, setLocalDevice] = useState(device);
    const [selectedSensorId, setSelectedSensorId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);

    // Legend state
    const [gaugeRanges, setGaugeRanges] = useState([]);
    const [barRanges, setBarRanges] = useState([]);

    // --- FIX: USECALLBACK HANDLERS with functional updates ---
    const handleGaugeRangeChange = useCallback((index, field, value) => {
        setGaugeRanges(currentRanges =>
            currentRanges.map((item, i) => {
                if (i !== index) return item;
                return { ...item, [field]: value };
            })
        );
    }, []); // Empty dependency array

    const handleAddGaugeRange = useCallback(() => {
        setGaugeRanges(currentRanges => [
            ...currentRanges,
            { id: crypto.randomUUID(), label: '', max: 0, colorClass: 'stroke-gray-400' }
        ]);
    }, []); // Empty dependency array

    const handleRemoveGaugeRange = useCallback((index) => {
        setGaugeRanges(currentRanges => currentRanges.filter((_, i) => i !== index));
    }, []); // Empty dependency array

    const handleBarRangeChange = useCallback((index, field, value) => {
        setBarRanges(currentRanges =>
            currentRanges.map((item, i) => {
                if (i !== index) return item;
                return { ...item, [field]: value };
            })
        );
    }, []); // Empty dependency array

    const handleAddBarRange = useCallback(() => {
        setBarRanges(currentRanges => [
            ...currentRanges,
            { id: crypto.randomUUID(), label: '', max: 0, colorClass: 'fill-gray-400' }
        ]);
    }, []); // Empty dependency array

    const handleRemoveBarRange = useCallback((index) => {
        setBarRanges(currentRanges => currentRanges.filter((_, i) => i !== index));
    }, []); // Empty dependency array
    // --- END FIX ---

    const loadSensorConfig = useCallback((sensorId) => {
        if (!sensorId) return;
        // Use the localDevice state
        const sensor = localDevice.sensors.find(s => s.id === Number(sensorId));
        if (sensor && sensor.legend_config) {
            setGaugeRanges((sensor.legend_config.gauge_ranges || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
            setBarRanges((sensor.legend_config.bar_ranges || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
        } else {
            setGaugeRanges([]);
            setBarRanges([]);
        }
    }, [localDevice.sensors]); // Depend on localDevice.sensors

    useEffect(() => {
        if (isOpen) {
            // When modal opens, capture the *current* device prop
            setLocalDevice(device); 
            
            if (device.sensors.length > 0) {
                const firstSensorId = device.sensors[0].id;
                setSelectedSensorId(firstSensorId);
                
                // Manually call loadSensorConfig logic here since state updates are async
                const sensor = device.sensors.find(s => s.id === Number(firstSensorId));
                if (sensor && sensor.legend_config) {
                    setGaugeRanges((sensor.legend_config.gauge_ranges || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
                    setBarRanges((sensor.legend_config.bar_ranges || []).map(r => ({...r, id: r.id || crypto.randomUUID() })));
                } else {
                    setGaugeRanges([]);
                    setBarRanges([]);
                }
            }
        }
    }, [isOpen]); // <-- FIX: REMOVED `device` from dependency array

    const handleSensorChange = (e) => {
        const newSensorId = e.target.value;
        setSelectedSensorId(newSensorId);
        // Update: loadSensorConfig now depends on localDevice.sensors, which is set in the useEffect above.
        // Since setting the sensorId happens synchronously, we can call loadSensorConfig right away
        // and it will access the current localDevice state that was captured on modal open.
        loadSensorConfig(newSensorId); 
    };

    const handleSaveSettings = async () => {
        if (!selectedSensorId) return;
        setIsSaving(true);
        setError(null);
        
        const legend_config = {
            // Strip the transient 'id' field before saving
            gauge_ranges: gaugeRanges.map(({ id, ...rest }) => rest),
            bar_ranges: barRanges.map(({ id, ...rest }) => rest),
        };

        try {
            const response = await fetch(`${API_BASE_URL}/sensors/${selectedSensorId}/settings`, {
                method: 'POST',
                headers: {	
                    'Authorization': `Bearer ${token}`,	
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ legend_config })
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Failed to save settings due to server error.' }));
                throw new Error(errorData.message || 'Failed to save settings.');
            }
            
            onSettingsSaved();	
            onClose();

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;
    
    // Use localDevice to render
    const selectedSensor = localDevice.sensors.find(s => s.id === Number(selectedSensorId));

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl p-6 overflow-y-auto max-h-full">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-white">Sensor Settings</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl leading-none">&times;</button>
                </div>

                {/* Sensor Selector */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Select Sensor to Configure</label>
                    <select value={selectedSensorId} onChange={handleSensorChange} className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500">
                        {/* Use localDevice to render options */}
                        {localDevice.sensors.map(sensor => <option key={sensor.id} value={sensor.id}>{sensor.name}</option>)}
                    </select>
                </div>

                {isLoading && <p className="text-gray-400 text-center py-8">Loading...</p>}

                {!isLoading && selectedSensor && (
                    <div className="mt-6 space-y-6">
                        {/* Gauge Legend Editor */}
                        <div className="p-4 bg-gray-900/50 rounded-lg">
                             <h3 className="font-semibold text-white mb-3">Default Gauge Legend</h3>
                             <LegendEditor	
                                ranges={gaugeRanges}
                                onRangeChange={handleGaugeRangeChange}
                                onAddRange={handleAddGaugeRange}
                                onRemoveRange={handleRemoveGaugeRange}
                                type="gauge"
                            />
                        </div>

                        {/* Bar Chart Legend Editor */}
                        <div className="p-4 bg-gray-900/50 rounded-lg">
                             <h3 className="font-semibold text-white mb-3">Default Bar Chart Legend</h3>
                             <LegendEditor	
                                ranges={barRanges}
                                onRangeChange={handleBarRangeChange}
                                onAddRange={handleAddBarRange}
                                onRemoveRange={handleRemoveBarRange}
                                type="bar"
                            />
                        </div>
                    </div>
                )}
                
                {error && <p className="text-red-400 text-sm mt-4">{error}</p>}
                
                <div className="mt-6 flex justify-end items-center">
                    <div className="space-x-3">
                        <button onClick={onClose} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500">Cancel</button>
                        <button	
                            onClick={handleSaveSettings}	
                            disabled={isSaving}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-500 disabled:bg-gray-500"
                        >
                            {isSaving ? 'Saving...' : 'Save Settings'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
};


// --- SCREENS ---
const DeviceSelector = ({ devices, onSelectDevice }) => (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
        <h1 className="text-4xl font-bold text-white mb-2">Welcome</h1>
        <p className="text-lg text-gray-400 mb-8">Please select a device to monitor.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
            {(devices || []).map(device => (
                <button key={device.id} onClick={() => onSelectDevice(device.id)} className="bg-gray-800 p-6 rounded-lg text-left hover:bg-gray-700 hover:ring-2 hover:ring-indigo-500 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <h2 className="text-xl font-semibold text-white">{device.device_name}</h2>
                    <p className="text-gray-400">{device.location}</p>
                    <div className="flex items-center text-gray-400 mt-2 text-sm">
                        <span className={`h-2 w-2 rounded-full mr-2 ${device.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        {device.status}
                    </div>
                </button>
            ))}
        </div>
    </div>
);

const Dashboard = ({ device, onBack, widgets, setWidgets, saveDashboard, isSaving, saveError, fetchLayoutError, onRefreshDevices }) => {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isAlertsModalOpen, setIsAlertsModalOpen] = useState(false);
    const [isSensorSettingsModalOpen, setIsSensorSettingsModalOpen] = useState(false);
    const [editingWidget, setEditingWidget] = useState(null);

    const findSensorById = useCallback((sensorId) => (device.sensors || []).find(s => s.id === sensorId), [device.sensors]);
    const handleAddWidget = (newWidget) => setWidgets(prev => [...prev, newWidget]);
    const handleUpdateWidget = (updatedWidget) => setWidgets(prev => prev.map(w => w.id === updatedWidget.id ? updatedWidget : w));
    const handleDeleteWidget = (widgetId) => setWidgets(prev => prev.filter(w => w.id !== widgetId));
    
    return (
        <div className="bg-gray-900 text-white min-h-screen font-sans">
            <div className="container mx-auto p-4 md:p-6 lg:p-8">
                <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6">
                    <div>
                        <button onClick={onBack} className="text-sm text-indigo-400 hover:underline mb-2">&larr; Change Device</button>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{device.device_name}</h1>
                        <div className="flex items-center text-gray-400 mt-1">
                            <span className={`h-3 w-3 rounded-full mr-2 ${device.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                            {device.status} - {device.location}
                        </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-4 sm:mt-0">
                        <button onClick={() => setIsSensorSettingsModalOpen(true)} className="flex items-center gap-2 bg-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-600 transition-colors shadow-md text-sm">
                            <CogIcon /> Sensor Settings
                        </button>
                        <button onClick={() => setIsAlertsModalOpen(true)} className="flex items-center gap-2 bg-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-600 transition-colors shadow-md text-sm">
                            <BellIcon /> Manage Alerts
                        </button>
                        <button onClick={saveDashboard} disabled={isSaving} className="flex items-center gap-2 bg-green-600 px-4 py-2 rounded-lg font-semibold hover:bg-green-500 transition-colors shadow-md disabled:bg-gray-500 disabled:cursor-not-allowed text-sm">
                            <SaveIcon /> {isSaving ? 'Saving...' : 'Save'}
                        </button>
                        <button onClick={() => { setEditingWidget(null); setIsAddModalOpen(true); }} className="flex items-center gap-2 bg-indigo-600 px-4 py-2 rounded-lg font-semibold hover:bg-indigo-500 transition-colors shadow-md text-sm">
                            <PlusIcon /> Add Widget
                        </button>
                    </div>
                </header>

                {saveError && <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-md text-sm mb-4">{saveError}</div>}
                
                <div className="mt-4">
                    {fetchLayoutError && <div className="text-center py-10 px-4 bg-gray-800 rounded-lg"><h2 className="text-xl font-semibold text-yellow-300">Could Not Load Dashboard Layout</h2><p className="text-yellow-400 mt-2">Error: {fetchLayoutError}</p></div>}
                    {!fetchLayoutError && widgets.length === 0 && <div className="text-center py-20 bg-gray-800 rounded-lg"><h2 className="text-xl font-semibold text-gray-300">Your Dashboard is Empty</h2><p className="text-gray-500 mt-2">Click "Add Widget" to start building your dashboard.</p></div>}
                    {!fetchLayoutError && widgets.length > 0 && (
                        <div className="grid grid-cols-12 auto-rows-[100px] gap-4">
                            {widgets.map((widget) => (	
                                <Widget	
                                    key={widget.id}	
                                    widget={widget}	
                                    sensor={findSensorById(widget.sensorId)}	
                                    onEdit={(w) => { setEditingWidget(w); setIsAddModalOpen(true); }}	
                                />	
                            ))}
                        </div>
                    )}
                </div>
            </div>
            
            <WidgetConfigModal	
                isOpen={isAddModalOpen}	
                onClose={() => setIsAddModalOpen(false)}	
                onSave={editingWidget ? handleUpdateWidget : handleAddWidget}	
                onDelete={handleDeleteWidget}	
                sensors={device.sensors}	
                widgetToEdit={editingWidget}	
            />
            
            <AlertsModal	
                isOpen={isAlertsModalOpen}	
                onClose={() => setIsAlertsModalOpen(false)}	
                device={device}	
                token={localStorage.getItem('token')}	
            />
            
            <SensorSettingsModal	
                isOpen={isSensorSettingsModalOpen}
                onClose={() => setIsSensorSettingsModalOpen(false)}
                device={device}
                token={localStorage.getItem('token')}
                onSettingsSaved={onRefreshDevices} // Callback to refresh all device data
            />
        </div>
    );
};


// --- MAIN APP COMPONENT ---
export default function App() {
    const [devices, setDevices] = useState([]);
    const [selectedDeviceId, setSelectedDeviceId] = useState(null);
    const [widgets, setWidgets] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [fetchError, setFetchError] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState(null);
    const token = localStorage.getItem('token');

    useEffect(() => {
        // Check if Tailwind is already loaded
        if (!document.querySelector('link[href*="tailwindcss"]')) {
            const link = document.createElement("link");
            link.href = "https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css";
            link.rel = "stylesheet";
            document.head.appendChild(link);
            // No cleanup needed as it's a one-time addition
        }
    }, []);

    const fetchDevices = useCallback(async () => {
        if (!token) { setFetchError("Authentication Error: Please log in."); setIsLoading(false); return; }
        // Set loading true only if it's the initial load
        // setIsLoading(true);	
        try {
            const response = await fetch(`${API_BASE_URL}/devices`, { 
                headers: { 
                    'Authorization': `Bearer ${token}`, 
                    'Accept': 'application/json' 
                },
                cache: 'no-store' // <-- FIX: Add this line to prevent caching
            });
            if (!response.ok) { const errorData = await response.json().catch(() => ({ message: 'Failed to fetch devices.' })); throw new Error(errorData.message); }
            const newDevicesData = await response.json();
            
            // --- FIX: Race Condition ---
            // Use a functional update to get the *absolute latest* sensor values
            // that might have come from the polling interval, and merge them with
            // the new device config data from this fetch.
            setDevices(currentDevices => {
                // Create a map of the most recent values from the polling state
                const valueMap = new Map();
                // Find the currently selected device *in the state we are updating*
                const currentSelected = currentDevices.find(d => d.id === selectedDeviceId);
                
                if (currentSelected) {
                    currentSelected.sensors.forEach(sensor => {
                        if (sensor.value) {
                            valueMap.set(sensor.id, sensor.value);
                        }
                    });
                }

                // Now, map over the *new* device data from the API
                return newDevicesData.devices.map(newDevice => {
                    // And merge in the latest *values* we just saved
                    const updatedSensors = newDevice.sensors.map(newSensor => {
                        if (valueMap.has(newSensor.id)) {
                            return { ...newSensor, value: valueMap.get(newSensor.id) };
                        }
                        return newSensor;
                    });
                    return { ...newDevice, sensors: updatedSensors };
                });
            });
            // --- END FIX ---

        } catch (err) { setFetchError(err.message); }
        finally { setIsLoading(false); } // Only set loading false on initial load
    }, [token, selectedDeviceId]); // <-- Add selectedDeviceId dependency

    useEffect(() => { fetchDevices(); }, [fetchDevices]);

    const fetchDashboard = useCallback(async (deviceId) => {
        if (!token) return;
        setFetchError(null);
        try {
            const response = await fetch(`${API_BASE_URL}/dashboards/${deviceId}`, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' }});
            if (!response.ok) { const errorData = await response.json().catch(() => ({ message: 'Failed to fetch dashboard layout.' })); throw new Error(errorData.message); }
            const data = await response.json();
            // Add stable IDs to legend configs when loading dashboard
            const formattedWidgets = (data.widgets || []).map(w => ({	
                ...w,
                id: w.id,	
                widgetType: w.widget_type,	
                sensorId: w.device_sensor_id,	
                layout: { w: w.layout_w, h: w.layout_h },	
                config: {
                    ...w.config,
                    colorRanges: (w.config.colorRanges || []).map(r => ({...r, id: crypto.randomUUID() })),
                    barColorRanges: (w.config.barColorRanges || []).map(r => ({...r, id: crypto.randomUUID() })),
                },	
            }));
            setWidgets(formattedWidgets);
        } catch (err) { setFetchError(err.message); setWidgets([]); }
    }, [token]);

    const saveDashboard = async () => {
        if (!token || !selectedDeviceId) return;
        setIsSaving(true); setSaveError(null);
        const payload = {	
            widgets: widgets.map(w => ({	
                widgetType: w.widgetType,	
                sensorId: w.sensorId,	
                layout: { w: w.layout.w, h: w.layout.h },	
                // Strip internal 'id' from config ranges before saving
                config: {
                    ...w.config,
                    colorRanges: w.config.colorRanges ? w.config.colorRanges.map(({ id, ...rest }) => rest) : null,
                    barColorRanges: w.config.barColorRanges ? w.config.barColorRanges.map(({ id, ...rest }) => rest) : null,
                },	
            }))
        };
        try {
            const response = await fetch(`${API_BASE_URL}/dashboards/${selectedDeviceId}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify(payload) });
            if (!response.ok) { const errorData = await response.json(); throw new Error(errorData.message || 'Failed to save dashboard.'); }
            
            // Refetch to get any new widget IDs from DB and add stable IDs
            await fetchDashboard(selectedDeviceId);	
            setSaveError(null);
        } catch (err) { setSaveError(err.message); }
        finally { setIsSaving(false); }
    };
    
    useEffect(() => {
        if (!selectedDeviceId) return;
        const fetchData = async () => {
            if(!token) return;
            try {
                const response = await fetch(`${API_BASE_URL}/devices/${selectedDeviceId}/latest-data`, { headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' } });
                if (!response.ok) { console.error("Failed to fetch latest sensor data."); return; }
                const latestData = await response.json();
                setDevices(prevDevices => {
                    return prevDevices.map(device => {
                        if (device.id === selectedDeviceId) {
                            const updatedSensors = (device.sensors || []).map(sensor => {
                                if (latestData[sensor.id]) {
                                    return {	
                                        ...sensor,	
                                        value: {
                                            value: latestData[sensor.id].value.value,
                                            timestamp: latestData[sensor.id].timestamp
                                        }	
                                    };
                                }
                                // Return sensor as-is if no new data (keeps old value)
                                return sensor;
                            });
                            return { ...device, sensors: updatedSensors };
                        }
                        return device;
                    });
                });
            } catch(err) { console.error("Error fetching latest data:", err); }
        };
        fetchData(); // Initial fetch
        const intervalId = setInterval(fetchData, 5000); // Polling
        return () => clearInterval(intervalId); // Cleanup on unmount
    }, [selectedDeviceId, token]);

    const handleSelectDevice = (deviceId) => {
        setFetchError(null);
        setWidgets([]); // Clear old widgets immediately
        setSelectedDeviceId(deviceId);
        fetchDashboard(deviceId);
    };
    
    const handleRefreshDevices = useCallback(async () => {
        // This callback is triggered by SensorSettingsModal after saving.
        // We need to refetch all device data, as sensor legends might have changed
        const currentSelectedId = selectedDeviceId;
        setIsLoading(true);	
        
        try {
            // This will fetch all devices, including the new legend_config
            await fetchDevices();	

        } catch (error) {
            console.error("Failed to refresh devices:", error);
        } finally {
            setIsLoading(false);
            // If we are on a device page, re-fetch its dashboard
            // to ensure widgets reflect any legend changes (if they use defaults)
            if (currentSelectedId) {
                // We refetch the dashboard, but the `devices` state is already
                // updated from fetchDevices(), so the new sensor defaults
                // will be available to the components.
                fetchDashboard(currentSelectedId);
            }
        }
    }, [selectedDeviceId, fetchDevices, fetchDashboard]); // Dependencies


    const selectedDevice = devices.find(d => d.id === selectedDeviceId);

    if (isLoading && !selectedDevice) { return <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">Loading Devices...</div>; }
    if (fetchError && !selectedDevice) { return <div className="bg-gray-900 text-red-400 min-h-screen flex items-center justify-center">{fetchError}</div>; }
    if (!selectedDevice) { return <DeviceSelector devices={devices} onSelectDevice={handleSelectDevice} />; }

    return (	
        <Dashboard	
            device={selectedDevice}	
            onBack={() => { setSelectedDeviceId(null); setFetchError(null); setWidgets([]); }}	
            widgets={widgets}	
            setWidgets={setWidgets}	
            saveDashboard={saveDashboard}	
            isSaving={isSaving}	
            saveError={saveError}	
            fetchLayoutError={fetchError}
            onRefreshDevices={handleRefreshDevices} // Pass the new handler
        />	
    );
}

