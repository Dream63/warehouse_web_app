import React from "react";
import FormField from "../../../modals/FormField";
import { COLORS, inputStyle, infoStyles } from "../../../../theme";
import endpoints from "../../../../../endpoints.json";
import SearchableSelect from "../../../modals/SearchableSelect";

const IdentityEdit = ({ item, onChange, categories }) => {
  const [formData, setFormData] = React.useState({
    name: "",
    ean_code: "",
    category_id: 0,
    description: "",
    threshold: 0,
    reorder_qty: -1,
  });

  React.useEffect(() => {
    if (item) {
      const initialData = {
        name: item.name || "",
        ean_code: item.ean_code || "",
        category_id: item.category_id || 0,
        description: item.description || "",
        threshold: item.threshold || 0,
        reorder_qty: item.reorder_qty || -1,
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
      <FormField label="Name" required={true}>
        <input
          name="name"
          autoComplete="off"
          value={formData.name}
          onChange={handleChange}
          style={inputStyle}
        />
      </FormField>
      <FormField label="EAN" required={true}>
        <input
          name="ean_code"
          autoComplete="off"
          value={formData.ean_code}
          onChange={handleChange}
          style={inputStyle}
        />
      </FormField>
      <FormField label="Category" required={true}>
        <SearchableSelect
          name="category_id"
          list={categories}
          value={formData.category_id || ""}
          onChange={handleChange}
        />
      </FormField>
      <div style={infoStyles.grid}>
        <FormField label="Threshold">
          <input
            name="threshold"
            autoComplete="off"
            type="number"
            value={formData.threshold}
            onChange={handleChange}
            style={inputStyle}
          />
        </FormField>
        <FormField
          label="Reorder Quantity"
          underText={"by default `threshold * 2` "}
        >
          <input
            name="reorder_qty"
            autoComplete="off"
            type="number"
            value={formData.reorder_qty}
            onChange={handleChange}
            style={inputStyle}
          />
        </FormField>
      </div>
      <FormField label="Description">
        <textarea
          name="description"
          autoComplete="off"
          value={formData.description}
          onChange={handleChange}
          rows="3"
          style={{ ...inputStyle, resize: "none" }}
        />
      </FormField>
    </div>
  );
};

export default IdentityEdit;
