import Modal from "./Modal";
import {
  buttonStylePrimary,
  buttonStyleSecondary,
  COLORS,
  infoStyles,
} from "../../theme";
import InfoFooterModal from "./InfoFooterModal";

// Added 'error' to the props list
const InfoModal = ({
  isOpen,
  headerColor = COLORS.primary,
  title,
  statusText,
  displayStatusValue,
  created_text,
  item,
  onClose,
  error,
  showDescriptionBox = true,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      headerColor={headerColor}
      footer={
        <InfoFooterModal
          item={item}
          created_text={created_text}
          last_edit_text="Last Edit: "
        />
      }
    >
      <div style={infoStyles.container}>
        {/* Status */}
        {statusText?.trim() ? (
          <div style={infoStyles.infoStatusSection}>
            <span style={infoStyles.label}>{statusText}</span>
            {displayStatusValue}
          </div>
        ) : (
          <></>
        )}
        {children}
        {showDescriptionBox && (
          <div style={infoStyles.descriptionBox}>
            <span style={infoStyles.infoGridLabel}>Description</span>
            <p style={infoStyles.descriptionBoxText}>
              {item.description ||
                item.reason ||
                "No detailed description available for this Item."}
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
};

const errorStyle = {
  padding: "10px",
  borderRadius: "6px",
  color: COLORS.textError,
  fontSize: "0.85rem",
  display: "flex",
  alignItems: "center",
  gap: "8px",
};

export default InfoModal;
