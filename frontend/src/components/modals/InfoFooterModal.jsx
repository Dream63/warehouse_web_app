import { infoStyles } from "../../theme";

const InfoFooterModal = ({ item, created_text, last_edit_text }) => {
  return (
    <div style={infoStyles.modalFooter}>
      <span>
        {created_text}
        {item.created_at ? new Date(item.created_at).toLocaleString() : "N/A"}
      </span>
      {item.last_edit && (
        <span>
          <br />
          {last_edit_text}
          {new Date(item.last_edit).toLocaleString()}
        </span>
      )}
    </div>
  );
};

export default InfoFooterModal;
