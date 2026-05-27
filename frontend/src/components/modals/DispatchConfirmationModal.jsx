import { COLORS } from "../../theme";
import ModalSaveClose from "./ModalSaveClose";

const DispatchConfirmationModal = ({ isOpen, onClose, onConfirm, items, error }) => {
  // Calculate totals for the summary
  const totalQty = items.reduce((sum, i) => sum + Number(i.qty), 0);
  const uniqueZones = [...new Set(items.map(i => i.zone_id))].length;

  return (
    <ModalSaveClose
      title="Confirm Dispatch"
      isOpen={isOpen}
      onClose={onClose}
      onSave={() => onConfirm(items)}
      saveLabel="Confirm & Dispatch"
      headerColor={COLORS.success} // Green header for positive action
      error={error}
    >
      <div style={modalBodyStyle}>
        <p>Are you sure you want to dispatch these items?</p>
        
        <div style={summaryBoxStyle}>
          <div style={summaryItemStyle}>
            <span style={labelStyle}>Total Items:</span>
            <span style={valueStyle}>{items.length} rows</span>
          </div>
          <div style={summaryItemStyle}>
            <span style={labelStyle}>Total Quantity:</span>
            <span style={valueStyle}>{totalQty} units</span>
          </div>
          <div style={summaryItemStyle}>
            <span style={labelStyle}>Affected Zones:</span>
            <span style={valueStyle}>{uniqueZones} zones</span>
          </div>
        </div>

        <p style={warningTextStyle}>
          This action cannot be undone.
        </p>
      </div>
    </ModalSaveClose>
  );
};

// --- Styles ---
const modalBodyStyle = { padding: "10px 0", fontSize: "0.95rem" };
const summaryBoxStyle = { 
  backgroundColor: "#f8f9fa", 
  padding: "15px", 
  borderRadius: "8px", 
  margin: "15px 0",
  border: "1px solid #ddd" 
};
const summaryItemStyle = { display: "flex", justifyContent: "space-between", marginBottom: "5px" };
const labelStyle = { color: "#666" };
const valueStyle = { fontWeight: "bold", color: COLORS.primary };
const warningTextStyle = { color: COLORS.textError, fontSize: "0.85rem", fontStyle: "italic" };


export default DispatchConfirmationModal;