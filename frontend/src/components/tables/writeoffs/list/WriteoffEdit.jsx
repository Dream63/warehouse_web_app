import React from "react";
import { inputStyle } from "../../../../theme";
import FormField from "../../../modals/FormField";
import endpoints from "../../../../../endpoints.json";

const WriteoffEdit = ({ item, onChange }) => {
  const [formData, setFormData] = React.useState({
    qty_removed: 0,
    reason: "",
  });

  React.useEffect(() => {
    // 1. Initialize Form Data
    if (item) {
      setFormData({
        qty_removed: item.qty_removed || 0,
        reason: item.reason || "",
      });
    }
  }, [item]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...formData, [name]: value };
    setFormData(updated);
    onChange(updated);
  };

  return (
    <div>
      <FormField label="Quantity" required={true}>
        <input
          name="qty_removed"
          type="number"
          value={formData.qty_removed}
          onChange={handleChange}
          style={inputStyle}
        />
      </FormField>

      <FormField label="Reason">
        <textarea
          name="reason"
          autoComplete="off"
          value={formData.reason}
          onChange={handleChange}
          rows="3"
          style={{ ...inputStyle, resize: "none" }}
        />
      </FormField>
    </div>
  );
};

export default WriteoffEdit;
