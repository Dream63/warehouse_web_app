import {
  buttonStylePrimary,
  buttonStyleSecondary,
  buttonStyleTextSecondary,
} from "../../theme";

const Footer = ({ totalPages, currentPage, setCurrentPage }) => {
  return (
    <div style={styles.footerStyle}>
      <button
        style={
          currentPage <= 1
            ? styles.changePageButtonUnactive
            : styles.changePageButtonActive
        }
        disabled={currentPage <= 1}
        onClick={() => setCurrentPage((prev) => prev - 1)}
      >
        {" < "}
      </button>

      <div style={{ display: "flex", gap: "5px" }}>
        {[...Array(totalPages)].map((_, i) => (
          <button
            key={i + 1}
            onClick={() => setCurrentPage(i + 1)}
            style={
              currentPage === i + 1
                ? buttonStylePrimary
                : buttonStyleTextSecondary
            }
          >
            {i + 1}
          </button>
        ))}
      </div>

      <button
        style={
          currentPage >= totalPages
            ? styles.changePageButtonUnactive
            : styles.changePageButtonActive
        }
        disabled={currentPage >= totalPages}
        onClick={() => setCurrentPage((prev) => prev + 1)}
      >
        {" > "}
      </button>
    </div>
  );
};

const styles = {
  footerStyle: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "20px",
    gap: "10px",
  },
  changePageButtonActive: {
    ...buttonStyleSecondary,
    padding: "3px 8px",
  },
  changePageButtonUnactive: {
    ...buttonStyleTextSecondary,
    padding: "3px 8px",
  },
};

export default Footer;
