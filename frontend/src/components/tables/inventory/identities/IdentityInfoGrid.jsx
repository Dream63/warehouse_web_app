import { infoStyles } from "../../../../theme";

const IdentityInfoGrid = ({ item }) => {
  return (
    <div style={infoStyles.grid}>
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Item ID</span>
        <span style={infoStyles.infoGridValue}>#{item.id}</span>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>EAN</span>
        <span style={infoStyles.infoGridValue}>#{item.ean_code}</span>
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
        <span style={infoStyles.infoGridLabel}>Stock Level</span>
        <span style={infoStyles.infoGridValue}>{item.total_qty} </span>
      </div>
      
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Threshold</span>
        <span style={infoStyles.infoGridValue}>{item.threshold} </span>
      </div>
    </div>
  );
};

export default IdentityInfoGrid;
