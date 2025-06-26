import React from "react";

const Settings = ({ 
  bgColor, setBgColor, 
  sidebarColor, setSidebarColor, 
  sidebarTextColor, setSidebarTextColor, 
  setShowSettings // <-- Added to control modal visibility
}) => {
  return (
    <div className="modal fade show d-block" tabIndex="-1" aria-labelledby="settingsModalLabel" aria-hidden="true">
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Settings</h5>
            <button type="button" className="btn-close" onClick={() => setShowSettings(false)}></button>
          </div>
          <div className="modal-body">
            <label>Dashboard Background Color:</label>
            <input type="color" className="form-control mt-2" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />

            <label className="mt-3">Sidebar Background Color:</label>
            <input type="color" className="form-control mt-2" value={sidebarColor} onChange={(e) => setSidebarColor(e.target.value)} />

            <label className="mt-3">Sidebar Text Color:</label>
            <input type="color" className="form-control mt-2" value={sidebarTextColor} onChange={(e) => setSidebarTextColor(e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
