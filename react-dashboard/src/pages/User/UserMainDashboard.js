import React, { useState, useEffect, useCallback } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Fix default marker icons (otherwise markers won't show in CRA / webpack)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const API_BASE_URL = "http://127.0.0.1:8000/api";

/* ----------------------------------------------------
   Small reusable button style (to match your design)
---------------------------------------------------- */
const topButtonBase = {
  borderRadius: "999px",
  padding: "8px 18px",
  fontSize: "13px",
  fontWeight: 500,
  border: "none",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  cursor: "pointer",
};

const GreyButton = (props) => (
  <button
    {...props}
    style={{
      ...topButtonBase,
      backgroundColor: "#1f2933",
      color: "#e5e7eb",
    }}
  />
);

const GreenButton = (props) => (
  <button
    {...props}
    style={{
      ...topButtonBase,
      backgroundColor: "#16a34a",
      color: "#ffffff",
    }}
  />
);

const PurpleButton = (props) => (
  <button
    {...props}
    style={{
      ...topButtonBase,
      backgroundColor: "#6366f1",
      color: "#ffffff",
    }}
  />
);

/* ----------------------------------------------------
   WIDGET SHELL + RENDERER
---------------------------------------------------- */

const WidgetShell = ({ title, onEdit, onDelete,children }) => (
  <div
    style={{
      height: "100%",
      borderRadius: "18px",
      background: "#0b1020",
      border: "1px solid rgba(255,255,255,0.04)",
      boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
      padding: "18px 18px 16px",
      display: "flex",
      flexDirection: "column",
      color: "#e5e7eb",
    }}
  >
    <div
    style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "10px",
  }}
    >
      <div style={{ fontSize: "14px", fontWeight: 600 }}>{title}</div>
      {onEdit && (
        <button
          onClick={onEdit}
          style={{
            fontSize: "11px",
            padding: "4px 10px",
            borderRadius: "999px",
            border: "1px solid rgba(148,163,184,0.5)",
            background: "transparent",
            color: "#94a3b8",
            cursor: "pointer",
          }}
        >
          Edit
        </button>
      )}
      {onDelete && (
      <button
        onClick={onDelete}
        style={{
          fontSize: "11px",
          padding: "4px 10px",
          borderRadius: "999px",
          border: "1px solid rgba(248,113,113,0.7)",
          background: "rgba(239,68,68,0.08)",
          color: "#fecaca",
          cursor: "pointer",
        }}
      >
        Delete
      </button>
    )}

    </div>

    <div style={{ flex: 1, minHeight: 0 }}>{children}</div>
  </div>
);

/* ----- WIDGET IMPLEMENTATIONS ---------------------- */

// 1) Overall devices summary
const DeviceSummaryWidget = ({ devices }) => {
  const total = devices.length;
  const online = devices.filter((d) =>
    String(d.status || "").toLowerCase().includes("active")
  ).length;
  const offline = total - online;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0,1fr))",
        gap: "14px",
        fontSize: "13px",
      }}
    >
      <SummaryPill
        label="Total devices"
        value={total}
        color="#e5e7eb"
        sub="All registered nodes"
      />
      <SummaryPill
        label="Online"
        value={online}
        color="#22c55e"
        dotColor="#22c55e"
        sub="Reporting data"
      />
      <SummaryPill
        label="Offline"
        value={offline}
        color="#f97373"
        dotColor="#ef4444"
        sub="Not reporting"
      />
    </div>
  );
};

const SummaryPill = ({ label, value, color, dotColor, sub }) => (
  <div
    style={{
      borderRadius: "12px",
      padding: "10px 12px",
      background: "linear-gradient(to bottom,#020617,#020617)",
      border: "1px solid rgba(148,163,184,0.35)",
    }}
  >
    <div
      style={{
        fontSize: "11px",
        color: "#9ca3af",
        marginBottom: "4px",
        display: "flex",
        alignItems: "center",
        gap: "6px",
      }}
    >
      {dotColor && (
        <span
          style={{
            width: "7px",
            height: "7px",
            borderRadius: "999px",
            backgroundColor: dotColor,
          }}
        />
      )}
      {label}
    </div>
    <div
      style={{
        fontSize: "22px",
        fontWeight: 700,
        color: color,
        lineHeight: "1.1",
      }}
    >
      {value}
    </div>
    <div
      style={{
        fontSize: "11px",
        color: "#64748b",
        marginTop: "4px",
      }}
    >
      {sub}
    </div>
  </div>
);

// 2) Devices list
const DeviceTableWidget = ({ devices, limit }) => {
  const rows = devices.slice(0, limit || 6);

  return (
    <div
      style={{
        height: "100%",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          fontSize: "11px",
          color: "#9ca3af",
          marginBottom: "6px",
        }}
      >
        Showing {rows.length} of {devices.length} devices
      </div>
      <div
        style={{
          borderRadius: "12px",
          border: "1px solid rgba(148,163,184,0.35)",
          overflow: "hidden",
          flex: 1,
          minHeight: 0,
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "12px",
          }}
        >
          <thead
            style={{
              background: "#020617",
              color: "#9ca3af",
              textAlign: "left",
            }}
          >
            <tr>
              <th style={{ padding: "8px 10px" }}>Name</th>
              <th style={{ padding: "8px 10px" }}>Type</th>
              <th style={{ padding: "8px 10px" }}>Location</th>
              <th style={{ padding: "8px 10px", textAlign: "right" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => {
              const isActive = String(d.status || "")
                .toLowerCase()
                .includes("active");
              return (
                <tr
                  key={d.id}
                  style={{
                    borderTop: "1px solid rgba(15,23,42,0.9)",
                    background: "#020617",
                  }}
                >
                  <td style={{ padding: "8px 10px", color: "#e5e7eb" }}>
                    {d.device_name}
                  </td>
                  <td style={{ padding: "8px 10px", color: "#9ca3af" }}>
                    {d.device_type || "-"}
                  </td>
                  <td style={{ padding: "8px 10px", color: "#9ca3af" }}>
                    {d.location || "-"}
                  </td>
                  <td
                    style={{
                      padding: "8px 10px",
                      textAlign: "right",
                      color: isActive ? "#22c55e" : "#f97373",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <span
                        style={{
                          width: "7px",
                          height: "7px",
                          borderRadius: "999px",
                          backgroundColor: isActive ? "#22c55e" : "#ef4444",
                        }}
                      />
                      {isActive ? "Active" : "Offline"}
                    </span>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    padding: "14px 10px",
                    textAlign: "center",
                    color: "#64748b",
                  }}
                >
                  No devices yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 3) Text note widget
const TextNoteWidget = ({ text }) => (
  <div
    style={{
      height: "100%",
      borderRadius: "12px",
      border: "1px dashed rgba(148,163,184,0.5)",
      padding: "10px 12px",
      fontSize: "13px",
      color: "#e5e7eb",
      background:
        "linear-gradient(135deg,rgba(79,70,229,0.06),rgba(14,116,144,0.05))",
    }}
  >
    {text || "Use this area for quick notes: maintenance reminders, tasks…"}
  </div>
);


// 4) Real map widget using Leaflet + device coordinates
const DeviceMapWidget = ({ devices }) => {
  // Convert coords to numbers and filter valid ones
  const devicesWithCoords = devices
    .map((d) => {
      const lat = Number(d.latitude);
      const lng = Number(d.longitude);
      return {
        ...d,
        latitudeNum: lat,
        longitudeNum: lng,
      };
    })
    .filter(
      (d) =>
        !Number.isNaN(d.latitudeNum) && !Number.isNaN(d.longitudeNum)
    );

  // Default center: either first device or Quetta
  const defaultCenter = devicesWithCoords.length
    ? [devicesWithCoords[0].latitudeNum, devicesWithCoords[0].longitudeNum]
    : [30.1798, 66.9750]; // Quetta approx

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: "14px",
        overflow: "hidden",
        border: "1px solid rgba(148,163,184,0.5)",
        boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
      }}
    >
      <MapContainer
        center={defaultCenter}
        zoom={12}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer
          // OpenStreetMap tiles
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
        />

        {devicesWithCoords.map((d) => (
          <Marker
            key={d.id}
            position={[d.latitudeNum, d.longitudeNum]}
          >
            <Popup>
              <div style={{ fontSize: "12px" }}>
                <strong>{d.device_name}</strong>
                <br />
                {d.location && <span>{d.location}<br /></span>}
                Lat: {d.latitudeNum.toFixed(4)}, Lng:{" "}
                {d.longitudeNum.toFixed(4)}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};





const truncate = (str, len) =>
  !str || str.length <= len ? str : str.slice(0, len) + "…";

// Decide which widget to render
const WidgetRenderer = ({ widget, devices }) => {
  const type = widget.type;

  if (type === "device-summary") {
    return <DeviceSummaryWidget devices={devices} />;
  }

  if (type === "device-table") {
    return (
      <DeviceTableWidget
        devices={devices}
        limit={widget.config.limit || 6}
      />
    );
  }

  if (type === "text-note") {
    return <TextNoteWidget text={widget.config.text} />;
  }

  if (type === "device-map") {
  return <DeviceMapWidget devices={devices} />;
}


  return (
    <div style={{ fontSize: "12px", color: "#9ca3af" }}>
      Unknown widget type: {type}
    </div>
  );
};

/* ----------------------------------------------------
   WIDGET CONFIG MODAL (ADD / EDIT)
   NOTE: no hooks from parent here (no setSaving, widgets, etc)
---------------------------------------------------- */

const WidgetConfigModal = ({ open, onClose, onSave, editingWidget }) => {
  const isEdit = !!editingWidget;

  const [type, setType] = useState("device-summary");
  const [title, setTitle] = useState("");
  const [width, setWidth] = useState(4);
  const [height, setHeight] = useState(3);
  const [limit, setLimit] = useState(6);
  const [text, setText] = useState("");

  // Sync form when opening / editing
  useEffect(() => {
    if (!open) return;

    if (editingWidget) {
      setType(editingWidget.type);
      setTitle(editingWidget.config?.title || "");
      setWidth(editingWidget.layout?.w || 4);
      setHeight(editingWidget.layout?.h || 3);
      setLimit(editingWidget.config?.limit || 6);
      setText(editingWidget.config?.text || "");
    } else {
      setType("device-summary");
      setTitle("");
      setWidth(4);
      setHeight(3);
      setLimit(6);
      setText("");
    }
  }, [open, editingWidget]);

  if (!open) return null;

  const defaultTitleForType = (t) => {
    if (t === "device-summary") return "Devices summary";
    if (t === "device-table") return "Devices list";
    if (t === "device-map") return "Devices map";
    if (t === "text-note") return "Note";
    return "Widget";
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const id = editingWidget?.id ?? `w-${Date.now()}`;

    const newWidget = {
      id,
      type,
      // Layout in our 12-column grid
      layout: {
        w: Number(width) || 4,
        h: Number(height) || 3,
      },
      // Data used by the renderer
      config: {
        title: title || defaultTitleForType(type),
        ...(type === "device-table" ? { limit: Number(limit) || 6 } : {}),
        ...(type === "text-note" ? { text } : {}),
      },
      // Extra meta used when saving
      widgetType: "user-overview",
      sourceType: "global",
      sourceId: null,
    };

    onSave(newWidget);
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15,23,42,0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,       // 🔥 keep this high
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          position: "relative",
          zIndex: 10000,    // 🔥 modal content always above everything
          width: "100%",
          maxWidth: "520px",
          borderRadius: "18px",
          background: "#020617",
          border: "1px solid rgba(148,163,184,0.5)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.7)",
          padding: "18px 20px 16px",
          color: "#e5e7eb",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <div style={{ fontSize: "16px", fontWeight: 600 }}>
            {isEdit ? "Edit widget" : "Add widget"}
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              background: "transparent",
              color: "#9ca3af",
              fontSize: "20px",
              lineHeight: 1,
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>

        <div style={{ fontSize: "12px", color: "#9ca3af", marginBottom: 12 }}>
          Design your personal overview dashboard. These widgets use data from
          all your devices.
        </div>

        {/* Form body */}
        <div style={{ display: "grid", gap: "10px" }}>
          {/* Type */}
          <div>
            <label
              style={{ fontSize: "11px", color: "#9ca3af", marginBottom: 4 }}
            >
              Widget type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={{
                width: "100%",
                padding: "7px 10px",
                borderRadius: "10px",
                backgroundColor: "#020617",
                color: "#e5e7eb",
                border: "1px solid rgba(148,163,184,0.7)",
                fontSize: "13px",
              }}
            >
              <option value="device-summary">Devices summary</option>
              <option value="device-table">Devices list</option>
              <option value="device-map">Devices map</option>
              <option value="text-note">Text note</option>
            </select>
          </div>

          {/* Title */}
          <div>
            <label
              style={{ fontSize: "11px", color: "#9ca3af", marginBottom: 4 }}
            >
              Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Example: Overall devices health"
              style={{
                width: "100%",
                padding: "7px 10px",
                borderRadius: "10px",
                backgroundColor: "#020617",
                color: "#e5e7eb",
                border: "1px solid rgba(148,163,184,0.7)",
                fontSize: "13px",
              }}
            />
          </div>

          {/* Size */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2,minmax(0,1fr))",
              gap: "10px",
            }}
          >
            <div>
              <label
                style={{
                  fontSize: "11px",
                  color: "#9ca3af",
                  marginBottom: 4,
                }}
              >
                Width (grid columns)
              </label>
              <input
                type="number"
                min={2}
                max={12}
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: "10px",
                  backgroundColor: "#020617",
                  color: "#e5e7eb",
                  border: "1px solid rgba(148,163,184,0.7)",
                  fontSize: "13px",
                }}
              />
            </div>
            <div>
              <label
                style={{
                  fontSize: "11px",
                  color: "#9ca3af",
                  marginBottom: 4,
                }}
              >
                Height (rows)
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: "10px",
                  backgroundColor: "#020617",
                  color: "#e5e7eb",
                  border: "1px solid rgba(148,163,184,0.7)",
                  fontSize: "13px",
                }}
              />
            </div>
          </div>

          {/* Extra options per type */}
          {type === "device-table" && (
            <div>
              <label
                style={{
                  fontSize: "11px",
                  color: "#9ca3af",
                  marginBottom: 4,
                }}
              >
                Number of devices to show
              </label>
              <input
                type="number"
                min={3}
                max={20}
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: "10px",
                  backgroundColor: "#020617",
                  color: "#e5e7eb",
                  border: "1px solid rgba(148,163,184,0.7)",
                  fontSize: "13px",
                }}
              />
            </div>
          )}

          {type === "text-note" && (
            <div>
              <label
                style={{
                  fontSize: "11px",
                  color: "#9ca3af",
                  marginBottom: 4,
                }}
              >
                Note text
              </label>
              <textarea
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a quick note…"
                style={{
                  width: "100%",
                  padding: "7px 10px",
                  borderRadius: "10px",
                  backgroundColor: "#020617",
                  color: "#e5e7eb",
                  border: "1px solid rgba(148,163,184,0.7)",
                  fontSize: "13px",
                  resize: "vertical",
                }}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: "16px",
            display: "flex",
            justifyContent: "flex-end",
            gap: "8px",
          }}
        >
          <GreyButton type="button" onClick={onClose}>
            Cancel
          </GreyButton>
          <PurpleButton type="submit">
            {isEdit ? "Update widget" : "Add widget"}
          </PurpleButton>
        </div>
      </form>
    </div>
  );
};


/* ----------------------------------------------------
   MAIN USER DASHBOARD PAGE
---------------------------------------------------- */

const UserMainDashboard = () => {
  const [devices, setDevices] = useState([]);
  const [widgets, setWidgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [widgetModalOpen, setWidgetModalOpen] = useState(false);
  const [editingWidget, setEditingWidget] = useState(null);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Load devices + user dashboard
  const fetchAll = useCallback(async () => {
    if (!token) {
      setError("Auth error: missing token.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [devicesRes, dashRes] = await Promise.all([
        fetch(`${API_BASE_URL}/devices`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }),
        fetch(`${API_BASE_URL}/user-dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }),
      ]);

      if (!devicesRes.ok) {
        throw new Error("Failed to load devices.");
      }
      const devicesJson = await devicesRes.json();
      setDevices(devicesJson.devices || devicesJson || []);

      if (dashRes.ok) {
        const dashJson = await dashRes.json();
        const formatted =
          (dashJson.widgets || []).map((w, idx) => ({
            id: w.id ?? `w-${idx}`,
            type: w.widget_type || w.widgetType || "device-summary",
            layout: {
              w: w.layout_w || w.layout?.w || 4,
              h: w.layout_h || w.layout?.h || 3,
            },
            config: w.config || {
              title:
                w.title ||
                (w.widget_type === "device-summary"
                  ? "Devices summary"
                  : "Widget"),
            },
          })) || [];

        setWidgets(formatted);
      } else {
        setWidgets([]);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Save dashboard layout to backend
  const handleSave = async () => {
    setSaving(true);
    setError(null);

    try {
      const tokenLocal = localStorage.getItem("token");

      const payload = {
        widgets: widgets.map((w) => ({
          widgetType: w.type,
          layout: {
            w: w.layout?.w ?? 4,
            h: w.layout?.h ?? 3,
          },
          config: w.config || {},
        })),
      };

      const res = await fetch(`${API_BASE_URL}/user-dashboard`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${tokenLocal}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        console.error(errJson);
        throw new Error(errJson?.message || "Failed to save dashboard");
      }

      // Re-fetch to stay in sync
      await fetchAll();
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddWidgetClick = () => {
    setEditingWidget(null);
    setWidgetModalOpen(true);
  };

  const handleDeleteWidget = (id) => {
  if (!window.confirm("Remove this widget from your dashboard?")) return;

  setWidgets((prev) => prev.filter((w) => w.id !== id));
};


  const handleWidgetSave = (widget) => {
    setWidgets((prev) => {
      const exists = prev.find((w) => w.id === widget.id);
      if (exists) {
        return prev.map((w) => (w.id === widget.id ? widget : w));
      }
      return [...prev, widget];
    });
  };

  const handleEditWidget = (widget) => {
    setEditingWidget(widget);
    setWidgetModalOpen(true);
  };

  const handleResetLayout = () => {
    if (
      window.confirm(
        "Reset your overview dashboard? This only clears layout for this page."
      )
    ) {
      setWidgets([]);
    }
  };

  /* --------------- RENDER -------------------------- */

  if (loading && !devices.length && !widgets.length) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#020617",
          color: "#e5e7eb",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "14px",
        }}
      >
        Loading dashboard…
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#020617",
        color: "#e5e7eb",
      }}
    >
      {/* PAGE HEADER – fits under your blue GOV header bar */}
      <div style={{ padding: "18px 28px 10px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "14px",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "12px",
                color: "#9ca3af",
                marginBottom: "4px",
              }}
            >
              Overview
            </div>
            <div
              style={{
                fontSize: "22px",
                fontWeight: 700,
                color: "#f9fafb",
                marginBottom: "4px",
              }}
            >
              My IoT Dashboard
            </div>
            <div style={{ fontSize: "12px", color: "#9ca3af" }}>
              Design your own home dashboard with device summaries, tables and
              map widgets. This is separate from node-specific dashboards.
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <GreyButton onClick={handleResetLayout}>
              <span>Reset layout</span>
            </GreyButton>

            <GreenButton onClick={handleSave} disabled={saving}>
              <span>{saving ? "Saving…" : "Save"}</span>
            </GreenButton>

            <PurpleButton onClick={handleAddWidgetClick}>
              <span>+ Add widget</span>
            </PurpleButton>
          </div>
        </div>

        {error && (
          <div
            style={{
              marginTop: "10px",
              padding: "8px 12px",
              borderRadius: "12px",
              backgroundColor: "rgba(239,68,68,0.1)",
              color: "#fecaca",
              fontSize: "12px",
              border: "1px solid rgba(248,113,113,0.5)",
            }}
          >
            {error}
          </div>
        )}
      </div>

      {/* WIDGET GRID */}
      <div style={{ padding: "6px 26px 26px" }}>
        {widgets.length === 0 ? (
          <div
            style={{
              borderRadius: "18px",
              border: "1px dashed rgba(148,163,184,0.7)",
              background:
                "radial-gradient(circle at top,#0f172a,#020617 60%)",
              padding: "28px",
              textAlign: "center",
              color: "#9ca3af",
              fontSize: "13px",
            }}
          >
            <div style={{ fontSize: "15px", color: "#e5e7eb", marginBottom: 4 }}>
              Your overview dashboard is empty
            </div>
            <div style={{ marginBottom: 12 }}>
              Add widgets to see a global summary of all your devices: counts,
              tables, and map overview.
            </div>
            <PurpleButton onClick={handleAddWidgetClick}>
              + Add first widget
            </PurpleButton>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12,minmax(0,1fr))",
              gridAutoRows: "150px",
              gap: "16px",
            }}
          >
            {widgets.map((w) => (
              <div
                key={w.id}
                style={{
                  gridColumn: `span ${w.layout?.w || 4}`,
                  gridRow: `span ${w.layout?.h || 3}`,
                  minWidth: 0,
                  minHeight: 0,
                }}
              >
              <WidgetShell
  title={w.config.title || "Widget"}
  onEdit={() => handleEditWidget(w)}
  onDelete={() => handleDeleteWidget(w.id)}
>
  <WidgetRenderer widget={w} devices={devices} />
</WidgetShell>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CONFIG MODAL */}
      <WidgetConfigModal
        open={widgetModalOpen}
        onClose={() => setWidgetModalOpen(false)}
        onSave={handleWidgetSave}
        editingWidget={editingWidget}
      />
    </div>
  );
};

export default UserMainDashboard;
