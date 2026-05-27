import { infoStyles } from "../../../../theme";

const ItemInfoGrid = ({ item }) => {
  return (
    <div>
      <div style={infoStyles.grid}>
        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>Item ID</span>
          <span style={infoStyles.infoGridValue}>#{item?.id}</span>
        </div>

        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>EAN</span>
          <span style={infoStyles.infoGridValue}>{item?.ean_code}</span>
        </div>

        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>Product Name</span>
          <span style={infoStyles.infoGridValue}>{item?.name}</span>
        </div>

        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>Category</span>
          <span style={infoStyles.infoGridValue}>{item?.category_name}</span>
        </div>

        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>Stock Level</span>
          <span style={infoStyles.infoGridValue}>{item?.qty}</span>
        </div>
        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>Zone</span>
          <span style={infoStyles.infoGridValue}>
            {item?.zone_name || "Unassigned"}
          </span>
        </div>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Expiration Date</span>
        <span style={infoStyles.infoGridValue}>
          {item?.expiration_date
            ? new Date(item.expiration_date).toLocaleDateString()
            : "No Expiry"}
        </span>
      </div>
    </div>
  );
};

export default ItemInfoGrid;
