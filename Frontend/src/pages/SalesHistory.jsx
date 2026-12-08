import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, Undo2 } from "lucide-react";
import useApiData from "../hooks/useApiData";
import saleService from "../services/saleService";
import DataTable from "../components/DataTable";
import SearchBar from "../components/SearchBar";
import Modal from "../components/Modal";
import ReceiptModal from "../components/ReceiptModal";
import { useToast } from "../context/ToastContext";
import { money, dateTime, todayStr, daysFromNowStr } from "../utils/format";

function SalesHistory() {
    const { toast } = useToast();
    const [params] = useSearchParams();

    const [from, setFrom] = useState(daysFromNowStr(-30));
    const [to, setTo] = useState(todayStr());
    const [query, setQuery] = useState("");
    const [detail, setDetail] = useState(null);
    const [receipt, setReceipt] = useState(null);

    const { data, loading, refresh } = useApiData(
        () => saleService.getAll({ from, to }),
        [from, to]
    );

    const rows = useMemo(() => {
        let list = data?.data || [];
        const q = query.trim().toLowerCase();
        if (q) {
            list = list.filter(
                (s) =>
                    s.receiptNumber.toLowerCase().includes(q) ||
                    (s.customerName || "").toLowerCase().includes(q) ||
                    (s.cashierName || "").toLowerCase().includes(q)
            );
        }
        return list;
    }, [data, query]);

    const revenue = rows.reduce((s, x) => s + x.finalAmount, 0);
    const profit = rows.reduce((s, x) => s + (x.profit || 0), 0);

    const columns = [
        { key: "receiptNumber", label: "Receipt", render: (r) => <code className="barcode">{r.receiptNumber}</code> },
        { key: "saleDate", label: "Date & Time", render: (r) => dateTime(r.saleDate) },
        { key: "customerName", label: "Customer" },
        { key: "cashierName", label: "Cashier" },
        { key: "paymentMethod", label: "Payment", render: (r) => <span className="mv-badge mv-SALE">{r.paymentMethod}</span> },
        { key: "items", label: "Items", align: "center", render: (r) => r.items.length },
        { key: "totalAmount", label: "Subtotal", align: "right", render: (r) => money(r.totalAmount) },
        { key: "finalAmount", label: "Total", align: "right", render: (r) => <strong>{money(r.finalAmount)}</strong> }
    ];

    return (
        <div className="page">
            <div className="period-stats">
                <div className="mini-stat card-3d-hover stagger-item stagger-1">
                    <span>Transactions</span>
                    <strong>{rows.length}</strong>
                </div>
                <div className="mini-stat card-3d-hover stagger-item stagger-2">
                    <span>Revenue</span>
                    <strong className="pos">{money(revenue)}</strong>
                </div>
                <div className="mini-stat card-3d-hover stagger-item stagger-3">
                    <span>Profit</span>
                    <strong className="pos">{money(profit)}</strong>
                </div>
                <div className="period-pickers">
                    <label>
                        From
                        <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
                    </label>
                    <label>
                        To
                        <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
                    </label>
                </div>
            </div>

            <DataTable
                columns={columns}
                rows={rows}
                loading={loading}
                emptyTitle="No sales in this period"
                emptyMessage="Try widening the date range, or record a sale at the POS."
                emptyIcon="🧾"
                onRetry={refresh}
                rowActions={(row) => (
                    <>
                        <button className="icon-btn" title="View details" onClick={() => setDetail(row)}>
                            <Eye size={15} />
                        </button>
                        <button
                            className="icon-btn"
                            title="Print receipt"
                            onClick={() => setReceipt(row)}
                        >
                            🖨
                        </button>
                    </>
                )}
                toolbar={
                    <div className="table-toolbar-inner">
                        <SearchBar
                            value={query}
                            onChange={setQuery}
                            placeholder="Search receipt, customer or cashier…"
                        />
                    </div>
                }
            />

            {/* Sale detail modal */}
            <Modal
                open={!!detail}
                onClose={() => setDetail(null)}
                title={`Sale ${detail?.receiptNumber}`}
                subtitle={detail ? `${dateTime(detail.saleDate)} · ${detail.customerName} · ${detail.cashierName}` : ""}
            >
                {detail && (
                    <div className="sale-detail">
                        <table className="data-table plain">
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th className="r">Qty</th>
                                    <th className="r">Unit</th>
                                    <th className="r">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {detail.items.map((i) => (
                                    <tr key={i.productId}>
                                        <td>{i.name}</td>
                                        <td className="r">{i.quantity}</td>
                                        <td className="r">{money(i.unitPrice)}</td>
                                        <td className="r">{money(i.subtotal)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="pos-summary">
                            <div className="pos-row"><span>Subtotal</span><b>{money(detail.totalAmount)}</b></div>
                            {detail.discount > 0 && (
                                <div className="pos-row"><span>Discount</span><b>-{money(detail.discount)}</b></div>
                            )}
                            <div className="pos-row total"><span>TOTAL</span><b>{money(detail.finalAmount)}</b></div>
                            <button className="btn btn-outline btn-block" onClick={() => { setReceipt(detail); setDetail(null); }}>
                                🖨 Open printable receipt
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            <ReceiptModal
                open={!!receipt}
                onClose={() => setReceipt(null)}
                sale={receipt}
            />
        </div>
    );
}

export default SalesHistory;
