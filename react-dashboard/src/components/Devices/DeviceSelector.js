import React from "react";
import { Form, Spinner, OverlayTrigger, Tooltip } from "react-bootstrap";
import { FaMicrochip } from "react-icons/fa";

export default function DeviceSelector({
  deviceLoading,
  devices,
  selectedDeviceId,
  setSelectedDeviceId,
}) {
  return (
    <div className="d-flex justify-content-end align-items-center mb-3 px-2" style={{ minHeight: 48 }}>
      <OverlayTrigger
        placement="bottom"
        overlay={<Tooltip>Select AQI Device</Tooltip>}
      >
        <span>
          <FaMicrochip size={18} className="me-1" color="#6366f1" />
        </span>
      </OverlayTrigger>
      {deviceLoading ? (
        <Spinner animation="border" size="sm" className="me-2" />
      ) : devices.length === 0 ? (
        <span className="text-warning small ms-1">No AQI devices found.</span>
      ) : (
        <Form.Select
          value={selectedDeviceId}
          onChange={e => setSelectedDeviceId(Number(e.target.value))}
          size="sm"
          className="device-selector-dropdown"
          style={{
            minWidth: 150,
            maxWidth: 220,
            fontWeight: 500,
            fontSize: 14,
            borderRadius: 18,
            border: "1.5px solid #e0e7ff",
            background: "linear-gradient(90deg, #f8fafc 70%, #e0e7ff 100%)",
            color: "#334155",
            boxShadow: "0 2px 8px rgba(44,62,80,0.06)",
            transition: "0.2s"
          }}>
          {devices.map(d => (
            <option key={d.id} value={d.id}>
              {d.device_name}
            </option>
          ))}
        </Form.Select>
      )}
    </div>
  );
}