import Modal from "./Modal";
import React, { useState } from "react";
import { buttonStylePrimary, buttonStyleSecondary, COLORS } from "../../theme";
import ModalSaveClose from "./ModalSaveClose";
import * as XLSX from "xlsx";
import FormField from "./FormField";
// Added 'error' to the props list
const ModalLoadSaveClose = ({
  title,
  headerColor = COLORS.primary,
  isOpen,
  onClose,
  onLoad,
  onSave,
  onDataLoaded,
  children,
  error,
  saveLabel = "Save",
  loadLabel = "Import"
}) => {
  if (!isOpen) return null;

  const [load, setLoad] = useState(false);
  const [rawData, setRawData] = useState(null);
  const [fileName, setFileName] = useState("");
  const [localError, setLocalError] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLocalError("");
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        const json = XLSX.utils.sheet_to_json(worksheet);

        if (json.length === 0) throw new Error("File is empty.");
        const columns = Object.keys(json[0]);

        setRawData({
          rows: json,
          columnCount: columns.length,
          rowCount: json.length,
          headers: columns,
        });

        setLocalError("");
      } catch (err) {
        setLocalError("Failed to parse Excel file.");
        setRawData(null);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSave = () => {
    if (!rawData) {
      setLocalError("Please select a valid file first.");
      return;
    }
    // Pass the parsed data back to the parent handler
    onDataLoaded(rawData);
    handleClose();
  };

  const handleClose = () => {
    setRawData(null);
    setFileName("");
    setLocalError("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      headerColor={headerColor}
      footer={
        <div>
          {/* Display error message if 'error' prop is provided */}
          {error && <div style={errorStyle}>{error}</div>}

          {/* Footer Buttons */}
          <div style={footerDiv}>
            <div style={footerButtonsDiv}>
              <button onClick={() => setLoad(!load)} style={{...buttonStylePrimary, backgroundColor: COLORS.action3}}>
                Load
              </button>
            </div>
            <div style={footerButtonsDiv}>
              <button onClick={onClose} style={buttonStyleSecondary}>
                Cancel
              </button>

              {!load ? (
                <button onClick={onSave} style={buttonStylePrimary}>
                  {saveLabel}
                </button>
              ) : (
                <button onClick={() => onLoad(rawData.rows)} style={buttonStylePrimary}>
                  {loadLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      }
    >
      {!load && children}
      {load && (
        <div style={containerStyle}>
          <FormField
            label={"Upload file"}
            required={true}
            underText={
              <p>
                Select an Excel file (.xlsx or .xls) to bulk load items. <br />
                The first row must contain column headers.
              </p>
            }
          >
            <label htmlFor="excel-upload" style={uploadBoxStyle}>
              <span style={{ fontSize: "2rem" }}>📊</span>
              <span style={{ fontWeight: "bold" }}>
                {fileName || "Click to browse or drag file here"}
              </span>
              <input
                id="excel-upload"
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
            </label>
          </FormField>

          {rawData && (
            <div style={successStateStyle}>
              Ready to import <b>{rawData.rowCount}</b> rows.
            </div>
          )}
        </div>
      )}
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

const footerDiv = {
  display: "flex",
  justifyContent: "space-between",
};
const footerButtonsDiv = {
  display: "flex",
  justifyContent: "center",
  gap: "10px",
};

const containerStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "15px",
  padding: "10px 0",
};

const textStyle = {
  color: COLORS.textSecondary || "#666",
  fontSize: "0.9rem",
  lineHeight: "1.4",
};

const uploadBoxStyle = {
  border: `2px dashed ${COLORS.primary}88`,
  borderRadius: "8px",
  padding: "30px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
  cursor: "pointer",
  backgroundColor: `${COLORS.primary}05`,
  transition: "background 0.2s",
};

const successStateStyle = {
  textAlign: "center",
  color: COLORS.success || "#28a745",
  fontSize: "0.9rem",
  marginTop: "5px",
};

export default ModalLoadSaveClose;
