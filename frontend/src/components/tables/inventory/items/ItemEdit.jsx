import React from "react";
import { inputStyle, infoStyles } from "../../../../theme.js";
import FormField from "../../../modals/FormField.jsx";
import endpoints from "../../../../../endpoints.json";
import SearchableSelect from "../../../modals/SearchableSelect.jsx";

const ItemEdit = ({ item, identities, zones, onChange }) => {
  const [formData, setFormData] = React.useState({
    identity_id: "",
    qty: 0,
    zone_id: "",
    expiration_date: "",
  });

  React.useEffect(() => {
    if (item) {
      setFormData({
        identity_id: item.identity_id || "",
        qty: item.qty || 0,
        zone_id: item.zone_id || "",
        expiration_date: item.expiration_date
          ? item.expiration_date.split("T")[0]
          : "",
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
      <FormField label="Idenitity" required={true}>
        <SearchableSelect
          name={"identity_id"}
          value={formData.identity_id}
          list={identities}
          onChange={handleChange}
        />
      </FormField>

      <div style={infoStyles.grid}>
        <FormField label="Quantity" required={true}>
          <input
            name="qty"
            type="number"
            value={formData.qty}
            onChange={handleChange}
            style={inputStyle}
          />
        </FormField>

        <FormField label="Storage Zone" required={true}>
          <SearchableSelect
            name="zone_id"
            value={formData.zone_id}
            list={zones}
            onChange={handleChange}
          />
        </FormField>
      </div>

      <FormField
        label="Expiration Date"
        underText="Optional: Leave blank if item does not expire."
      >
        <input
          name="expiration_date"
          type="date"
          value={formData.expiration_date}
          onChange={handleChange}
          style={inputStyle}
        />
      </FormField>
    </div>
  );
};

export default ItemEdit;
