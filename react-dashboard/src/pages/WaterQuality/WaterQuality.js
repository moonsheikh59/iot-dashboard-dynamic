import React, { useState, useEffect } from 'react';

const CircularGauge = ({ 
  title, 
  value, 
  unit, 
  min, 
  max, 
  color,
  warningThreshold,
  dangerThreshold 
}) => {
  const percentage = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const circumference = 2 * Math.PI * 30;
  const strokeDashoffset = circumference - (circumference * percentage) / 100;
  
  // Determine color based on thresholds
  let gaugeColor = color;
  if (dangerThreshold && value >= dangerThreshold) {
    gaugeColor = '#ef4444';
  } else if (warningThreshold && value >= warningThreshold) {
    gaugeColor = '#f59e0b';
  }
  
  const containerStyle = {
    backgroundColor: 'white',
    borderRadius: '8px',
    padding: '16px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minWidth: '0',
    flex: '1',
    minHeight: '180px',
  };

  const titleStyle = {
    color: '#374151',
    fontSize: 'clamp(10px, 2vw, 12px)',
    fontWeight: '500',
    marginBottom: '12px',
    textAlign: 'center',
    lineHeight: '1.2',
    height: '2.4em',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  const svgContainerStyle = {
    position: 'relative',
    width: 'clamp(60px, 15vw, 80px)',
    height: 'clamp(60px, 15vw, 80px)',
    marginBottom: '12px',
  };

  const valueContainerStyle = {
    position: 'absolute',
    top: '0',
    left: '0',
    right: '0',
    bottom: '0',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  };

  const valueStyle = {
    fontSize: 'clamp(14px, 3vw, 18px)',
    fontWeight: 'bold',
    color: '#1f2937',
  };

  const unitStyle = {
    fontSize: 'clamp(8px, 2vw, 10px)',
    color: '#6b7280',
  };

  const rangeStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    width: '100%',
    fontSize: 'clamp(8px, 1.5vw, 10px)',
    color: '#6b7280',
  };

  const svgSize = window.innerWidth < 768 ? 60 : 80;
  const radius = svgSize * 0.375; // 30/80 = 0.375

  return (
    <div style={containerStyle}>
      <div style={titleStyle}>{title}</div>
      
      <div style={svgContainerStyle}>
        <svg width={svgSize} height={svgSize} style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth={svgSize * 0.1}
          />
          {/* Progress circle */}
          <circle
            cx={svgSize / 2}
            cy={svgSize / 2}
            r={radius}
            fill="none"
            stroke={gaugeColor}
            strokeWidth={svgSize * 0.1}
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * radius}
            strokeDashoffset={2 * Math.PI * radius - (2 * Math.PI * radius * percentage) / 100}
            style={{
              transition: 'stroke-dashoffset 1s ease-out'
            }}
          />
        </svg>
        
        <div style={valueContainerStyle}>
          <span style={valueStyle}>
            {typeof value === 'number' ? value.toFixed(value < 10 ? 1 : 0) : value}
          </span>
          {unit && <span style={unitStyle}>{unit}</span>}
        </div>
      </div>
      
      <div style={rangeStyle}>
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};

const WaterQualityDashboard = () => {
  const [data, setData] = useState({
    ph: 7.0,
    turbidity: 2.2,
    tds: 1280,
    conductivity: 2000,
    temperature: 13.5,
    chlorine: 3.6,
    dissolvedOxygen: 6.75,
    oxygenPercentage: 68.08
  });

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => ({
        ph: Math.max(0, Math.min(14, prev.ph + (Math.random() - 0.5) * 0.2)),
        turbidity: Math.max(0, Math.min(200, prev.turbidity + (Math.random() - 0.5) * 0.5)),
        tds: Math.max(0, Math.min(10000, prev.tds + (Math.random() - 0.5) * 50)),
        conductivity: Math.max(0, Math.min(22000, prev.conductivity + (Math.random() - 0.5) * 100)),
        temperature: Math.max(-10, Math.min(100, prev.temperature + (Math.random() - 0.5) * 1)),
        chlorine: Math.max(0, Math.min(8, prev.chlorine + (Math.random() - 0.5) * 0.1)),
        dissolvedOxygen: Math.max(0, Math.min(20, prev.dissolvedOxygen + (Math.random() - 0.5) * 0.2)),
        oxygenPercentage: Math.max(0, Math.min(200, prev.oxygenPercentage + (Math.random() - 0.5) * 2))
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const containerStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f0f9ff 0%, #e0e7ff 100%)',
    padding: 'clamp(12px, 3vw, 24px)',
  };

  const mainContainerStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
  };

  const headerStyle = {
    marginBottom: 'clamp(16px, 4vw, 32px)',
    textAlign: 'center',
  };

  const titleStyle = {
    fontSize: 'clamp(24px, 5vw, 32px)',
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: '8px',
  };

  const subtitleStyle = {
    color: '#6b7280',
    marginBottom: '16px',
    fontSize: 'clamp(14px, 2.5vw, 16px)',
  };

  const liveIndicatorStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'white',
    padding: 'clamp(6px, 1.5vw, 8px) clamp(12px, 3vw, 16px)',
    borderRadius: '24px',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  };

  const dotStyle = {
    width: 'clamp(10px, 2.5vw, 12px)',
    height: 'clamp(10px, 2.5vw, 12px)',
    backgroundColor: '#22c55e',
    borderRadius: '50%',
    animation: 'pulse 2s infinite',
  };

  const rowStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: 'clamp(12px, 2vw, 16px)',
    marginBottom: 'clamp(12px, 2vw, 16px)',
  };

  const statusContainerStyle = {
    marginTop: 'clamp(16px, 4vw, 32px)',
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: 'clamp(16px, 3vw, 24px)',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  };

  const statusGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: 'clamp(12px, 2vw, 16px)',
  };

  return (
    <div style={containerStyle}>
      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }

          @media (max-width: 576px) {
            .water-quality-grid {
              grid-template-columns: repeat(2, 1fr) !important;
            }
          }

          @media (max-width: 400px) {
            .water-quality-grid {
              grid-template-columns: 1fr !important;
            }
          }
        `}
      </style>
      
      <div style={mainContainerStyle}>
        <div style={headerStyle}>
          <h1 style={titleStyle}>Water Quality Monitoring</h1>
          <p style={subtitleStyle}>Real-time water quality parameters</p>
          <div style={liveIndicatorStyle}>
            <div style={dotStyle}></div>
            <span style={{ fontSize: 'clamp(12px, 2vw, 14px)', color: '#6b7280' }}>Live Data</span>
          </div>
        </div>

        {/* First Row */}
        <div style={rowStyle} className="water-quality-grid">
          <CircularGauge
            title="Ph"
            value={data.ph}
            min={0}
            max={14}
            color="#22c55e"
            warningThreshold={8.5}
            dangerThreshold={9.5}
          />
          
          <CircularGauge
            title="Turbidity NTU"
            value={data.turbidity}
            min={0}
            max={200}
            color="#22c55e"
            warningThreshold={50}
            dangerThreshold={100}
          />
          
          <CircularGauge
            title="Total dissolved solids (TDS)"
            value={data.tds}
            unit="ppm"
            min={0}
            max={10000}
            color="#ef4444"
            warningThreshold={500}
            dangerThreshold={1000}
          />
          
          <CircularGauge
            title="Electrical Conductivity (uS/cm)"
            value={data.conductivity}
            min={0}
            max={22000}
            color="#ef4444"
            warningThreshold={1500}
            dangerThreshold={3000}
          />
        </div>

        {/* Second Row */}
        <div style={rowStyle} className="water-quality-grid">
          <CircularGauge
            title="Temperature"
            value={data.temperature}
            unit="°C"
            min={-10}
            max={100}
            color="#3b82f6"
          />
          
          <CircularGauge
            title="Chlorine Cl2"
            value={data.chlorine}
            unit="mg"
            min={0}
            max={8}
            color="#f59e0b"
            warningThreshold={4}
            dangerThreshold={6}
          />
          
          <CircularGauge
            title="Dissolved Oxygen (DO)"
            value={data.dissolvedOxygen}
            unit="mg"
            min={0}
            max={20}
            color="#3b82f6"
            warningThreshold={5}
            dangerThreshold={3}
          />
          
          <CircularGauge
            title="Dissolved Oxygen Percentage"
            value={data.oxygenPercentage}
            unit="%"
            min={0}
            max={200}
            color="#f59e0b"
            warningThreshold={120}
            dangerThreshold={150}
          />
        </div>

        <div style={statusContainerStyle}>
          <h2 style={{ 
            fontSize: 'clamp(18px, 3vw, 20px)', 
            fontWeight: 'bold', 
            color: '#1f2937', 
            marginBottom: 'clamp(12px, 2vw, 16px)' 
          }}>
            Water Quality Status
          </h2>
          <div style={statusGridStyle}>
            <div style={{ 
              backgroundColor: '#f0fdf4', 
              border: '1px solid #bbf7d0', 
              borderRadius: '8px', 
              padding: 'clamp(12px, 2vw, 16px)' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                <div style={{ 
                  width: 'clamp(10px, 2vw, 12px)', 
                  height: 'clamp(10px, 2vw, 12px)', 
                  backgroundColor: '#22c55e', 
                  borderRadius: '50%', 
                  marginRight: '8px' 
                }}></div>
                <span style={{ fontWeight: '500', color: '#166534', fontSize: 'clamp(14px, 2vw, 16px)' }}>Optimal</span>
              </div>
              <p style={{ fontSize: 'clamp(12px, 1.8vw, 14px)', color: '#15803d', margin: '0' }}>
                Parameters within safe range
              </p>
            </div>
            
            <div style={{ 
              backgroundColor: '#fffbeb', 
              border: '1px solid #fed7aa', 
              borderRadius: '8px', 
              padding: 'clamp(12px, 2vw, 16px)' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                <div style={{ 
                  width: 'clamp(10px, 2vw, 12px)', 
                  height: 'clamp(10px, 2vw, 12px)', 
                  backgroundColor: '#f59e0b', 
                  borderRadius: '50%', 
                  marginRight: '8px' 
                }}></div>
                <span style={{ fontWeight: '500', color: '#92400e', fontSize: 'clamp(14px, 2vw, 16px)' }}>Warning</span>
              </div>
              <p style={{ fontSize: 'clamp(12px, 1.8vw, 14px)', color: '#d97706', margin: '0' }}>
                Some parameters need attention
              </p>
            </div>
            
            <div style={{ 
              backgroundColor: '#fef2f2', 
              border: '1px solid #fecaca', 
              borderRadius: '8px', 
              padding: 'clamp(12px, 2vw, 16px)' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                <div style={{ 
                  width: 'clamp(10px, 2vw, 12px)', 
                  height: 'clamp(10px, 2vw, 12px)', 
                  backgroundColor: '#ef4444', 
                  borderRadius: '50%', 
                  marginRight: '8px' 
                }}></div>
                <span style={{ fontWeight: '500', color: '#991b1b', fontSize: 'clamp(14px, 2vw, 16px)' }}>Alert</span>
              </div>
              <p style={{ fontSize: 'clamp(12px, 1.8vw, 14px)', color: '#dc2626', margin: '0' }}>
                Immediate action required
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WaterQualityDashboard;