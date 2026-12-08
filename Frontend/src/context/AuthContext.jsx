import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from "react";
import authService from "../services/authService";
import { can, canAccessRoute } from "../utils/permissions";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [loading, setLoading] = useState(false);

    // Restore session on application start
    useEffect(() => {
        const savedUser = localStorage.getItem("user");
        if (savedUser && token) {
            try {
                setUser(JSON.parse(savedUser));
            } catch (error) {
                localStorage.removeItem("user");
                localStorage.removeItem("token");
                setToken(null);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const login = useCallback(async (username, password) => {
        setLoading(true);
        try {
            const { data } = await authService.login(username, password);
            const userData = data.user || data;
            if (!userData || !userData.role) {
                throw new Error("Login response did not include a user with a role");
            }
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(userData));
            setToken(data.token);
            setUser(userData);
            return userData;
        } finally {
            setLoading(false);
        }
    }, []);

    const logout = useCallback(() => {
        authService.logout();
        setToken(null);
        setUser(null);
    }, []);

    // Role helpers --------------------------------------------------------
    const role = user?.role || null;

    const value = {
        user,
        token,
        login,
        logout,
        loading,
        isAuthenticated: !!token,
        role,
        isAdmin: role === "OWNER",
        isCashier: role === "CASHIER",
        isInventory: role === "INVENTORY_MANAGER",
        can: (action) => can(role, action),
        canAccessRoute: (routeKey) => canAccessRoute(role, routeKey),
        fullName: user?.fullName || user?.username || "User"
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to access authentication
export function useAuthContext() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuthContext must be used inside an AuthProvider");
    return ctx;
}

export default AuthContext;
