import { infoStyles } from "../../../../theme";

const TemplateInfoGrid = ({ item }) => {
  return (
    <div style={infoStyles.grid}>
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Item ID</span>
        <span style={infoStyles.infoGridValue}>#{item.id}</span>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Product Name</span>
        <span style={infoStyles.infoGridValue}>{item.name}</span>
      </div>

      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Category</span>
        <span style={infoStyles.infoGridValue}>{item.category}</span>
      </div>
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Reorder Quantity</span>
        <span style={infoStyles.infoGridValue}>{item.reorder_qty} </span>
      </div>
    </div>
  );
};

export default TemplateInfoGrid;
