import React from "react";
import useAuth from "../hooks/useAuth";
import RoleBadge from "../components/RoleBadge";
import { ROLE_LABELS, ROUTE_ACCESS } from "../utils/permissions";

function Profile() {
    const { user, fullName, role } = useAuth();

    const accessible = Object.entries(ROUTE_ACCESS)
        .filter(([, roles]) => roles.includes(role))
        .map(([key]) => key);

    return (
        <div className="page">
            <div className="card profile-card">
                <div className="avatar">
                    {(user?.fullName || fullName || "U")
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                </div>
                <h2>{user?.fullName || fullName}</h2>
                <p className="muted">@{user?.username}</p>
                <RoleBadge role={role} />
                <dl className="profile-meta">
                    <div>
                        <dt>Email</dt>
                        <dd>{user?.email || "—"}</dd>
                    </div>
                    <div>
                        <dt>Role</dt>
                        <dd>{ROLE_LABELS[role]}</dd>
                    </div>
                    <div>
                        <dt>Member since</dt>
                        <dd>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}</dd>
                    </div>
                </dl>
                <h4>Module access</h4>
                <ul className="access-list">
                    {accessible.map((a) => (
                        <li key={a}>• {a.replace(/-/g, " ")}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

export default Profile;
