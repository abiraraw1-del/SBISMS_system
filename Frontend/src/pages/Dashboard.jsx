import React from "react";
import { useNavigate } from "react-router-dom";
import {
    ShoppingCart,
    DollarSign,
    TrendingUp,
    Package,
    AlertTriangle,
    Plus,
    Boxes,
    ReceiptText
} from "lucide-react";
import useApiData from "../hooks/useApiData";
import reportService from "../services/reportService";
import saleService from "../services/saleService";
import StatCard from "../components/StatCard";
import Skeleton from "../components/Skeleton";
import TrendChart from "../components/TrendChart";
import LowStockWidget from "../components/LowStockWidget";
import { money, timeOnly } from "../utils/format";
import useAuth from "../hooks/useAuth";

function Dashboard() {
    const navigate = useNavigate();
    const { role } = useAuth();
    const { data: kpi, loading } = useApiData(() => reportService.getDashboard());
    const { data: recent, loading: salesLoading } = useApiData(() =>
        saleService.getAll()
    );

    const d = kpi?.data;
    const recentSales = (recent?.data || []).slice(0, 6);
    const canSell = role === "OWNER" || role === "CASHIER";
    const canStock = role === "OWNER" || role === "INVENTORY_MANAGER";

    return (
        <div className="page">
            <div className="page-actions">
                {canSell && (
                    <button className="btn btn-primary" onClick={() => navigate("/pos")}>
                        <ShoppingCart size={16} /> New Sale
                    </button>
                )}
                {canStock && (
                    <>
                        <button className="btn btn-outline" onClick={() => navigate("/products?new=1")}>
                            <Plus size={16} /> Add Product
                        </button>
                        <button className="btn btn-outline" onClick={() => navigate("/purchases?new=1")}>
                            <Boxes size={16} /> Stock-In
                        </button>
                    </>
                )}
            </div>

            {/* KPI cards */}
            {loading || !d ? (
                <Skeleton card count={5} />
            ) : (
                <div className="kpi-grid">
                    <StatCard
                        className="stagger-item stagger-1"
                        icon={<ShoppingCart size={22} />}
                        label="Today's Sales"
                        value={d.todaySalesCount}
                        sub="receipts processed today"
                        tone="primary"
                        onClick={canSell ? () => navigate("/sales-history") : undefined}
                    />
                    <StatCard
                        className="stagger-item stagger-2"
                        icon={<DollarSign size={22} />}
                        label="Today's Revenue"
                        value={money(d.todayRevenue)}
                        sub={`inventory value ${money(d.inventoryValue)}`}
                        tone="success"
                    />
                    <StatCard
                        className="stagger-item stagger-3"
                        icon={<TrendingUp size={22} />}
                        label="Today's Profit"
                        value={money(d.todayProfit)}
                        sub={`${d.totalProducts} products · ${d.totalCustomers} customers`}
                        tone="info"
                    />
                    <StatCard
                        className="stagger-item stagger-4"
                        icon={<Package size={22} />}
                        label="Total Products"
                        value={d.totalProducts}
                        sub={`${d.totalSuppliers} suppliers`}
                        tone="neutral"
                        onClick={canStock ? () => navigate("/products") : undefined}
                    />
                    <StatCard
                        className="stagger-item stagger-5"
                        icon={<AlertTriangle size={22} />}
                        label="Low-Stock Alerts"
                        value={d.lowStockCount}
                        sub={d.lowStockCount ? "action needed — restock" : "all stock healthy"}
                        tone={d.lowStockCount ? "danger" : "success"}
                        onClick={() => navigate("/inventory?filter=low")}
                    />
                </div>
            )}

            <div className="dashboard-grid">
                {/* Trend chart */}
                <div className="card span-2">
                    <header className="card-header">
                        <h3>Sales & Profit — last 7 days</h3>
                    </header>
                    {loading ? <Skeleton rows={5} /> : <TrendChart data={d?.trend} />}
                </div>

                <LowStockWidget />
            </div>

            <div className="dashboard-grid">
                {/* Recent transactions */}
                <div className="card span-2">
                    <header className="card-header">
                        <h3>
                            <ReceiptText size={17} /> Recent Transactions
                        </h3>
                        <button
                            className="btn btn-sm btn-outline"
                            onClick={() => navigate("/sales-history")}
                        >
                            View all
                        </button>
                    </header>
                    {salesLoading ? (
                        <Skeleton rows={5} />
                    ) : recentSales.length === 0 ? (
                        <p className="muted pad">No sales yet. Use the POS to record your first sale.</p>
                    ) : (
                        <ul className="recent-sales">
                            {recentSales.map((s) => (
                                <li key={s.id} onClick={() => navigate(`/sales-history?sale=${s.id}`)} role="button">
                                    <div className="rs-main">
                                        <strong>{s.receiptNumber}</strong>
                                        <span className="muted">
                                            {s.customerName} · {s.paymentMethod} · {s.items.length} item(s)
                                        </span>
                                    </div>
                                    <div className="rs-right">
                                        <strong>{money(s.finalAmount)}</strong>
                                        <span className="muted">
                                            {timeOnly(s.saleDate)} · {s.cashierName}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Quick actions */}
                <div className="card">
                    <header className="card-header">
                        <h3>Quick Actions</h3>
                    </header>
                    <div className="quick-actions">
                        {canSell && (
                            <button className="quick-action" onClick={() => navigate("/pos")}>
                                🛒 New Sale
                            </button>
                        )}
                        {canStock && (
                            <button className="quick-action" onClick={() => navigate("/products?new=1")}>
                                📦 Add Product
                            </button>
                        )}
                        {canStock && (
                            <button className="quick-action" onClick={() => navigate("/purchases?new=1")}>
                                🚚 Stock-In / Purchase
                            </button>
                        )}
                        {canSell && (
                            <button className="quick-action" onClick={() => navigate("/returns")}>
                                ↩ Process Return
                            </button>
                        )}
                        <button className="quick-action" onClick={() => navigate("/customers")}>
                            👥 Customers
                        </button>
                        {role === "OWNER" && (
                            <button className="quick-action" onClick={() => navigate("/reports")}>
                                📊 Reports
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
