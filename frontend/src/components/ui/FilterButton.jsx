import { COLORS, buttonStylePrimary } from "../../theme";
import FilterIcon from "../../assets/icons/filter.png";

const FilterButton = ({ setShowModal, isFiltered = false }) => {
  return (
    <button
      style={isFiltered ? filtered : unfiltered}
      onClick={() => setShowModal(true)}
    >
      <img
        style={{ width: "20px", height: "20px", opacity: "0.6" }}
        src={FilterIcon} 
        alt="🔍"
      />
    </button>
  );
};

const filtered = {
  ...buttonStylePrimary,
  padding: "0 15px",
  backgroundColor: COLORS.success,
};

const unfiltered = {
  ...buttonStylePrimary,
  padding: "0 15px",
};

export default FilterButton;
