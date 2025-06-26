import React, { useEffect, useState } from "react";
import Echo from "laravel-echo";
import Pusher from "pusher-js";

window.Pusher = Pusher;

const SensorDashboard = () => {
  const [sensorData, setSensorData] = useState([]);
  const [visibleDevices, setVisibleDevices] = useState({});

  useEffect(() => {
    const echo = new Echo({
      broadcaster: "pusher",
      key: "77bbff0ac9829d21e3ab", // Same as PUSHER_APP_KEY
      cluster: "ap2", // Same as PUSHER_APP_CLUSTER
      forceTLS: true,
    });

    echo.channel("sensor-data").listen(".SensorDataReceived", (e) => {
      console.log("Received from Laravel:", e);
      const newData = {
        device_id: e.device_id,
        data: e.sensorData,
        timestamp: new Date().toLocaleString(),
      };

      setSensorData((prev) => [newData, ...prev]);
    });

    return () => {
      echo.leave("sensor-data");
    };
  }, []);

  const toggleVisibility = (deviceId) => {
    setVisibleDevices((prev) => ({
      ...prev,
      [deviceId]: !prev[deviceId],
    }));
  };

  const groupedByDevice = sensorData.reduce((acc, item) => {
    if (!acc[item.device_id]) acc[item.device_id] = [];
    acc[item.device_id].push(item);
    return acc;
  }, {});

  return (
    <div className="p-4">
      <h2>📟 Live Sensor Feed</h2>

      {Object.keys(groupedByDevice).length === 0 ? (
        <p>No sensor data yet.</p>
      ) : (
        Object.entries(groupedByDevice).map(([deviceId, entries]) => (
          <div key={deviceId} className="card mb-3">
            <div className="card-header d-flex justify-content-between align-items-center">
              <strong>Device: {deviceId}</strong>
              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => toggleVisibility(deviceId)}
              >
                {visibleDevices[deviceId] ? "Hide" : "Show"} Data
              </button>
            </div>
            {visibleDevices[deviceId] && (
              <div className="card-body">
                {entries.map((entry, idx) => (
                  <div key={idx} className="border-bottom mb-2 pb-2">
                    <small className="text-muted">{entry.timestamp}</small>
                    <ul className="mb-0">
                      {Object.entries(entry.data).map(([k, v]) => (
                        <li key={k}>
                          {k}: <strong>{v}</strong>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default SensorDashboard;
