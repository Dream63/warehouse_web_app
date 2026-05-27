import { infoStyles } from "../../../../theme";

const DispatchInfoGrid = ({ item }) => {
  return (
    <div style={infoStyles.grid}>
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>ID</span>
        <span style={infoStyles.infoGridValue}>{item.id}</span>
      </div>
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>EAN</span>
        <span style={infoStyles.infoGridValue}>{item.ean_code}</span>
      </div>
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Product Name</span>
        <span style={infoStyles.infoGridValue}>{item.name}</span>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Stock Level</span>
        <span style={infoStyles.infoGridValue}>{item.qty}</span>
      </div>
    </div>
  );
};

export default DispatchInfoGrid;
