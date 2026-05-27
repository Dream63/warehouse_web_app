import React from "react";
import FormField from "../../../modals/FormField";
import { COLORS, inputStyle } from "../../../../theme";
import endpoints from "../../../../../endpoints.json";
import SearchableSelect from "../../../modals/SearchableSelect";

const DispatchEdit = ({ item, onChange, identities }) => {
  const [categories, setExistingCategories] = React.useState([]);

  const [formData, setFormData] = React.useState({
    id: item?.id,
    identity_id: "",
    qty: 0,
  });

  React.useEffect(() => {
    // 1. Initialize Form Data
    if (item) {
      const initialData = {
        id: item?.id || 0,
        identity_id: item.identity_id || "",
        qty: item.qty || 0,
      };
      setFormData(initialData);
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
          list={identities}
          value={formData.identity_id}
          onChange={handleChange}
        />
      </FormField>

      <FormField label="Quantity" required={true}>
        <input
          name="qty"
          type="number"
          value={formData.qty}
          onChange={handleChange}
          style={inputStyle}
        />
      </FormField>
    </div>
  );
};

export default DispatchEdit;
