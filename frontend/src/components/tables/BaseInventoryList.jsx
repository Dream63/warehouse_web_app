import { COLORS } from "../../theme";

const BaseInventoryList = ({
  items,
  renderHeader,
  renderItem,
  loading,
  emptyText = "No inventory items found.",
}) => {
  if (loading) return <div style={styles.loading}>Loading inventory...</div>;

  if (!items || items.length === 0) {
    return (
      <div style={styles.emptyState}>
        <p>{emptyText}</p>
      </div>
    );
  }

  return (
    <div style={styles.gridContainer}>
      <div style={{ boxSizing: "border-box", padding: "10px 20px" }}>
        {renderHeader()}
      </div>
      {items.map((item) => renderItem(item))}
    </div>
  );
};

const styles = {
  gridContainer: { display: "block" },
  emptyState: { textAlign: "center", padding: "40px", color: "#94a3b8" },
  loading: { textAlign: "center", padding: "20px" },
};

export default BaseInventoryList;
