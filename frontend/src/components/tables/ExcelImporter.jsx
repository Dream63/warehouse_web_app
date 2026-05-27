import * as XLSX from 'xlsx';

const ExcelImporter = ({ onDataParsed, onError }) => {
  
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Converts sheet to JSON using the first row as keys
        const rawJson = XLSX.utils.sheet_to_json(worksheet);
        
        if (rawJson.length === 0) {
          throw new Error("The uploaded file is empty.");
        }

        onDataParsed(rawJson);
      } catch (err) {
        if (onError) onError(err.message);
      }
    };

    reader.onerror = () => onError("File reading failed.");
    reader.readAsArrayBuffer(file);
    
    // Reset input so the same file can be uploaded again if needed
    e.target.value = '';
  };

  return (
    <div className="upload-container">
      <input 
        type="file" 
        accept=".xlsx, .xls, .csv" 
        onChange={handleFileUpload} 
        style={{ display: 'none' }} 
        id="excel-upload"
      />
      <label htmlFor="excel-upload" className="btn-upload">
        Import from Excel
      </label>
    </div>
  );
};

export default ExcelImporter;