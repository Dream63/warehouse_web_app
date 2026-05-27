import React from "react";
import FormField from "../../../modals/FormField";
import { COLORS, inputStyle } from "../../../../theme";
import endpoints from "../../../../../endpoints.json";

const CategoryEdit = ({ item, onChange }) => {
  const [formData, setFormData] = React.useState({
    name: "",
    description: "",
  });

  React.useEffect(() => {
    if (item) {
      const initialData = {
        name: item.name || "",
        description: item.description || "",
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

export default CategoryEdit;
