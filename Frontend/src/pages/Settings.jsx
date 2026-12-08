import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import RoleBadge from "../components/RoleBadge";
import { useToast } from "../context/ToastContext";
import { ROLE_LABELS, ROUTE_ACCESS } from "../utils/permissions";
import mock from "../services/mockData";

function Settings() {
    const { role, fullName } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();

    const [currency, setCurrency] = useState("$");
    const [lowStockAlerts, setLowStockAlerts] = useState(true);

    const accessible = Object.entries(ROUTE_ACCESS)
        .filter(([, roles]) => roles.includes(role))
        .map(([key]) => key);

    return (
        <div className="page settings-page">
            <div className="settings-grid">
                <div className="card card-3d-hover stagger-item stagger-1">
                    <header className="card-header">
                        <h3>Preferences</h3>
                    </header>
                    <div className="form">
                        <label>
                            Currency symbol
                            <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                                <option value="$">$ Dollar</option>
                                <option value="€">€ Euro</option>
                                <option value="£">£ Pound</option>
                                <option value="Sh">Sh Shilling</option>
                            </select>
                        </label>
                        <label className="toggle-label">
                            <input
                                type="checkbox"
                                checked={lowStockAlerts}
                                onChange={(e) => setLowStockAlerts(e.target.checked)}
                            />
                            Show low-stock alert badge in header
                        </label>
                        <button
                            className="btn btn-primary"
                            onClick={() => toast.success("Preferences saved (demo)")}
                        >
                            Save preferences
                        </button>
                    </div>
                </div>

                <div className="card card-3d-hover stagger-item stagger-2">
                    <header className="card-header">
                        <h3>Your access</h3>
                    </header>
                    <p>
                        Signed in as <strong>{fullName}</strong> — <RoleBadge role={role} />
                    </p>
                    <p className="muted">
                        As {ROLE_LABELS[role]} you can access:
                    </p>
                    <ul className="access-list">
                        {accessible.map((a) => (
                            <li key={a}>• {a.replace(/-/g, " ")}</li>
                        ))}
                    </ul>
                </div>

                <div className="card card-3d-hover stagger-item stagger-3">
                    <header className="card-header">
                        <h3>Data (demo mode)</h3>
                    </header>
                    <p className="muted">
                        While the backend is not connected, all data is stored
                        locally in your browser. You can reset the demo
                        database to its seed state.
                    </p>
                    <button
                        className="btn btn-danger"
                        onClick={() => {
                            mock.reset();
                            toast.success("Demo database reset — reloading…");
                            setTimeout(() => window.location.reload(), 800);
                        }}
                    >
                        Reset demo data
                    </button>
                </div>

                <div className="card card-3d-hover stagger-item stagger-4">
                    <header className="card-header">
                        <h3>Account</h3>
                    </header>
                    <button className="btn btn-outline" onClick={() => navigate("/profile")}>
                        View my profile
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Settings;
