import { tableStyles } from "../../theme";

const ItemsPerPage = ({ list = [20, 50, 100], itemsPerPage, setItemsPerPage }) => {
  return (
    <div>
      <span style={tableStyles.displayBarLabel}>Show:</span>
      {list.map((size) => (
        <button
          key={size}
          onClick={() => setItemsPerPage(size)}
          style={
            size === itemsPerPage
              ? tableStyles.pageSizeButtonActive
              : tableStyles.pageSizeButton
          }
        >
          {size}
        </button>
      ))}
    </div>
  );
};

export default ItemsPerPage;
