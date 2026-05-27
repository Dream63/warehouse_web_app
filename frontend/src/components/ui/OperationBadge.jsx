import React from "react";
import { COLORS } from "../../theme";

const OperationBadge = ({ opType }) => {
  const type = String(opType).toUpperCase();

  const operationConfig = {
    POST: { color: "#10b981", label: "CREATE" },
    BULK_IMPORT: { color: "#059669", label: "BULK IMPORT" },
    RETURN: { color: "#34d399", label: "RETURN" },

    MOVE: { color: "#3b82f6", label: "MOVE" },
    DISPATCH: { color: "#2563eb", label: "DISPATCH" },
    EDIT: { color: "#60a5fa", label: "EDIT" },
    EXPORT: { color: "#1d4ed8", label: "EXPORT" },
    OTHER: { color: "#94a3b8", label: "OTHER" },

    WARNING: { color: "#f59e0b", label: "WARNING" },
    ADJUST: { color: "#fbbf24", label: "ADJUST" },
    SPLIT: { color: "#d97706", label: "SPLIT" },

    DELETE: { color: "#ef4444", label: "DELETE" },
    BULK_DELETE: { color: "#b91c1c", label: "BULK DELETE" },
    WRITEOFF: { color: "#dc2626", label: "WRITE-OFF" },
    ERROR: { color: "#7f1d1d", label: "SYSTEM ERROR" },

    SYSTEM: { color: "#8b5cf6", label: "SYSTEM" },
    AUTH: { color: "#a855f7", label: "AUTH" },
  };

  const { color, label } = operationConfig[type] || operationConfig.OTHER;

  const bgColor = color + "20"; // Adding 20 for ~12% transparency (hex)

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "600",
        textTransform: "uppercase",
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}`,
        textAlign: "center",
        minWidth: "80px",
      }}
    >
      {label}
    </span>
  );
};

export default OperationBadge;
