import { infoStyles } from "../../../../theme";

const ZoneInfoGrid = ({ item }) => {
  return (
    <div style={infoStyles.grid}>
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>ID</span>
        <span style={infoStyles.infoGridValue}>#{item.id}</span>
      </div>
      <div style={infoStyles.infoGroup}>
        <span style={infoStyles.infoGridLabel}>Zone Name</span>
        <span style={infoStyles.infoGridValue}>{item.name}</span>
      </div>
    </div>
  );
};

export default ZoneInfoGrid;
