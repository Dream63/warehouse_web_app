import React from "react";
import FormField from "../../../modals/FormField.jsx";
import { COLORS, inputStyle, infoStyles } from "../../../../theme.js";

const ItemWriteoff = ({ item, onChange }) => {
  const [writeOffData, setWriteOffData] = React.useState({
    qty_removed: 0,
    reason: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...writeOffData, [name]: value };
    setWriteOffData(updated);
    onChange(updated);
  };

  return (
    <div style={{ padding: "10px 0" }}>
      {/* Info Grid */}
      <div style={infoStyles.grid}>
        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>Product Name</span>
          <span style={infoStyles.infoGridValue}>{item?.name}</span>
        </div>

        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>Stock Level</span>
          <span style={infoStyles.infoGridValue}>{item?.qty}</span>
        </div>

        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>Expiration Date</span>
          <span style={infoStyles.infoGridValue}>
            {item?.expiration_date
              ? new Date(item.expiration_date).toLocaleDateString()
              : "No Expiry"}
          </span>
        </div>
        <div style={infoStyles.infoGroup}>
          <span style={infoStyles.infoGridLabel}>Zone</span>
          <span style={infoStyles.infoGridValue}>
            {item?.zone || "Unassigned"}
          </span>
        </div>
      </div>

      <FormField label="Quantity to Remove" required={true}>
        <input
          name="qty_removed"
          type="number"
          style={inputStyle}
          max={item?.qty_removed}
          value={writeOffData.qty_removed}
          onChange={handleChange}
        />
      </FormField>

      <FormField label="Reason / Description" required={true}>
        <textarea
          name="reason"
          style={{ ...inputStyle, height: "80px", resize: "none" }}
          placeholder="e.g. Damaged during transport, Expired, etc."
          value={writeOffData.reason}
          onChange={handleChange}
        />
      </FormField>
    </div>
  );
};

const styles = {
  gridStyle: {
    display: "grid",
    gridTemplateColumns: "60px 1.5fr 1fr 1fr 1fr 1fr",
    width: "100%",
    alignItems: "center",
    gap: "10px",
  },
};

export default ItemWriteoff;
