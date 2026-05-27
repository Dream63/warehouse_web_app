import Layout from "./Layout";
import {
  COLORS,
  buttonStylePrimary,
  tableStyles,
  infoStyles,
  textStyle,
} from "../theme";
import React, { useEffect, useState } from "react";
import api from "../api";

import BaseInventoryList from "./tables/BaseInventoryList";
import LogList from "./tables/logs/list/LogList";
import TableCardLog from "./tables/logs/list/TableCardLog";
import TableCardReorder from "./tables/reorder/list/TableCardReorder";
import TableCardItems from "./tables/inventory/items/TableCardItems";
import OperationBadge from "./ui/OperationBadge";
import StatusBadge from "./ui/StatusBadge";

const Home = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const renderExpireTableHeader = () => {
    return (
      <div style={styles.expireGridStyle}>
        <span>ID</span>
        <span>Name</span>
        <span>Qty</span>
        <span>Zone</span>
        <span>Exp. Date</span>
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderExpireItemHeader = (item) => {
    return (
      <div className="table-card" style={styles.expireGridStyle}>
        <span>i#{item.id}</span>
        <span
          title={item.name}
          style={{ ...tableStyles.textStyle, fontWeight: "bold" }}
        >
          {item.name}
        </span>
        <span style={{ fontWeight: "bold" }}>{item.qty}</span>
        <span>{item.zone_name}</span>
        <span>{item.expiration_date}</span>
      </div>
    );
  };

  const renderReorderTableHeader = () => {
    return (
      <div style={styles.reorderGridStyle}>
        <span>ID</span>
        <span>EAN</span>
        <span>Name</span>
        <span>Qty</span>
        <span style={{ fontWeight: "bold" }}>Status</span>
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderReorderItemHeader = (item) => {
    const recommendQty =
      item.reorder_qty - item.total_qty < 0
        ? 0
        : item.reorder_qty - item.total_qty;
    return (
      <div className="table-card" style={styles.reorderGridStyle}>
        <span>id#{item.id}</span>
        <span
          title={item.ean_code}
          style={{ ...styles.textStyle, fontWeight: "bold" }}
        >
          {item.ean_code}
        </span>
        <span title={item.name}>{item.name}</span>
        <span>{item.current_qty || 0}</span>

        <StatusBadge qty={item.current_qty} threshold={item.threshold} />
      </div>
    );
  };

  // Renders table header text
  const renderLogTableHeader = () => {
    return (
      <div style={styles.logGridStyle}>
        <span>ID</span>
        <span>User Name</span>
        <span>Time</span>
        <span>Context</span>
        <span>Operation</span>
      </div>
    );
  };
  // Renders the display inside "item bubble" (recommend it to corespond to table header)
  const renderLogItemHeader = (item) => {
    return (
      <div className="table-card" style={styles.logGridStyle}>
        <span>L#{item.id}</span>
        <span
          title={item.user_name}
          style={{ ...tableStyles.textStyle, fontWeight: "bold" }}
        >
          {item.user_name}
        </span>
        <span>
          {item.created_at
            ? new Date(item.created_at).toLocaleTimeString()
            : "N/A"}
        </span>
        <span>{item.details?.context || item.details?.entity}</span>
        <OperationBadge opType={item.operation} />
      </div>
    );
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/api/dashboard/stats");
        setStats(res.data);
      } catch (err) {
        console.error("Dashboard Load Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8">Loading Warehouse Stats...</div>;
  if (!stats) return <div className="p-8">No data available.</div>;

  return (
    <div>
      <h1 style={{ color: COLORS.textMainMuted }}>Warehouse Overview</h1>

      {/* 1. Top Row: Quick Stats */}
      <div style={infoStyles.grid}>
        <StatCard
          title="Total Items"
          value={stats.counts?.total_items || 0}
          color={COLORS.info}
        />
        <StatCard
          title="Product Types"
          value={stats.counts?.total_products || 0}
          color={COLORS.action3}
        />
        <StatCard
          title="Active Zones"
          value={stats.counts?.total_zones || 0}
          color={COLORS.success}
        />
        <StatCard
          title="Physical Units"
          value={stats.counts?.total_units || 0}
          color={COLORS.primary}
        />
      </div>

      <div style={styles.divider} />

      {/* 2. Low Stock Alerts */}
      <h2 style={styles.statusTitle}>Low Stock Alerts</h2>
      {stats.low_stock_alerts ? (
        <BaseInventoryList
          items={stats.low_stock_alerts}
          loading={loading}
          renderHeader={renderReorderTableHeader}
          renderItem={(identity) => (
            <TableCardReorder
              key={`id-${identity.id}`}
              item={identity}
              renderHeader={() => renderReorderItemHeader(identity)}
            />
          )}
        />
      ) : (
        <p style={styles.noItemsText}>No alerts for now...</p>
      )}

      <div style={styles.divider} />

      {/* Expiration Warnings */}
      <h2 style={styles.statusTitle}>Expiration Warnings</h2>
      {stats.expiry_alerts ? (
        <BaseInventoryList
          items={stats.expiry_alerts}
          loading={loading}
          renderHeader={renderExpireTableHeader}
          renderItem={(item) => (
            <TableCardItems
              key={`i-${item.id}`} // Unique key for item view
              item={item}
              renderHeader={() => renderExpireItemHeader(item)}
              isSelected={false}
            />
          )}
        />
      ) : (
        <p style={styles.noItemsText}>No alerts for now...</p>
      )}

      <div style={styles.divider} />

      {/* Recent Activity */}
      <h2 style={styles.statusTitle}>Recent Activity</h2>
      <BaseInventoryList
        items={stats.recent_logs}
        loading={false}
        renderHeader={renderLogTableHeader}
        renderItem={(item) => (
          <TableCardLog
            key={`L-${item.id}`}
            item={item}
            renderHeader={() => renderLogItemHeader(item)}
            isSelected={false}
          />
        )}
      />
    </div>
  );
};

// --- Helper Components for Styling ---

const StatCard = ({ title, value, color }) => (
  <div
    style={{
      border: "1px solid " + color,
      backgroundColor: `${color}20`,
      borderRadius: "30px",
      padding: "15px",
    }}
  >
    <p style={{ ...infoStyles.infoGridLabel, color: color, fontSize: "20px" }}>
      {title}
    </p>
    <p
      style={{ ...infoStyles.infoGridValue, fontSize: "40px", padding: "15px" }}
    >
      {value}
    </p>
  </div>
);

const DashboardTable = ({ title, data, columns, renderRow }) => (
  <div className="bg-white p-4 rounded-lg shadow min-h-[250px]">
    <h2 className="text-lg font-bold mb-4 border-b pb-2">{title}</h2>
    {data && data.length > 0 ? (
      <table className="w-full text-left">
        <thead>
          <tr className="text-gray-400 text-sm uppercase">
            {columns.map((col) => (
              <th key={col} className="p-2 font-normal">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{data.map(renderRow)}</tbody>
      </table>
    ) : (
      <p className="text-gray-400 italic text-center py-10">
        No alerts at this time.
      </p>
    )}
  </div>
);

const styles = {
  logGridStyle: {
    display: "grid",
    gridTemplateColumns: "100px 1fr 0.5fr 1.5fr 120px",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
  reorderGridStyle: {
    display: "grid",
    gridTemplateColumns: "60px 1.5fr 1.5fr 1fr 120px",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
  expireGridStyle: {
    display: "grid",
    gridTemplateColumns: "60px 1.5fr 1fr 1fr 1fr",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
  divider: {
    width: "100%",
    height: "1px",
    margin: "20px 0 10px 0",
    backgroundColor: COLORS.divider,
  },
  statusTitle: {
    ...textStyle,
    fontSize: "25px",
    color: COLORS.textMainMuted,
  },
  noItemsText: {
    ...textStyle,
    fontSize: "15px",
    color: COLORS.textMuted,
    fontWeight: "600",
  },
};

export default Home;
