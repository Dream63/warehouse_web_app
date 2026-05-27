import { infoStyles } from "../../../../theme";

const WriteoffInfoGrid = ({ item }) => {
  return (
    <div style={infoStyles.grid}>
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Write-Off ID</span>
        <span style={infoStyles.infoGridValue}>#{item.id}</span>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Product Name</span>
        <span style={infoStyles.infoGridValue}>{item.name}</span>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Category</span>
        <span style={infoStyles.infoGridValue}>{item.category_name}</span>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Quantity</span>
        <span style={infoStyles.infoGridValue}>{item.qty_removed}</span>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Zone</span>
        <span style={infoStyles.infoGridValue}>{item.zone_name || "N/A"}</span>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Expire Date</span>
        <span style={infoStyles.infoGridValue}>
          {item.expire_date
            ? new Date(item.expire_date).toLocaleDateString()
            : "N/A"}
        </span>
      </div>
    </div>
  );
};

export default WriteoffInfoGrid;
