import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom";
import { COLORS, inputStyle } from "../../theme";

const SearchableSelect = ({ name, list, value, onChange }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  const styles = {
    selectMenu: {
      position: "fixed",
      top: wrapperRef.current?.getBoundingClientRect().bottom + window.scrollY,
      left: wrapperRef.current?.getBoundingClientRect().left,
      width: wrapperRef.current?.offsetWidth,
      backgroundColor: COLORS.background,
      border: "1px solid " + COLORS.divider ,
      borderRadius: "4px",
      maxHeight: "200px",
      overflowY: "auto",
      zIndex: 1000,
      marginTop: "4px",
      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
    },
    selectMenuText: {
      padding: "4px 8px",
      fontSize: ".9rem",
      cursor: "pointer",
      color: COLORS.textMain,
    },
    noItemsFoundText: {
      padding: "10px",
      color: "#94a3b8",
      fontSize: "0.85rem",
    },
    selectMenuTextBackgroundOnValue: {},
  };

  useEffect(() => {
    const currentValue = list.find((item) => String(item.id) === String(value));
    if (currentValue) setSearchTerm(currentValue.name);
  }, [value, list]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const text = e.target.value;
    setSearchTerm(text);
    setIsOpen(true);

    const match = list.find(
      (item) => item.name.toLowerCase() === text.toLowerCase().trim(),
    );
    onChange({ target: { name: name, value: match ? match.id : "" } });
  };

  const handleSelect = (item) => {
    setSearchTerm(item.name);
    setIsOpen(false);
    onChange({ target: { name: name, value: item.id } });
  };

  const filteredList = list.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div ref={wrapperRef} style={{ position: "relative", width: "100%" }}>
      <input
        type="text"
        placeholder="Select..."
        value={searchTerm}
        onChange={handleInputChange}
        onFocus={() => setIsOpen(true)}
        style={inputStyle}
        autoComplete="off"
      />

      {isOpen &&
        ReactDOM.createPortal(
          <div style={styles.selectMenu}>
            {filteredList.length > 0 ? (
              filteredList.map((item) => (
                <div
                  key={item.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(item);
                  }}
                  style={{
                    ...styles.selectMenuText,
                    backgroundColor:
                      String(value) === String(item.id)
                        ? COLORS.selectElementHover
                        : "transparent",
                  }}
                  onMouseEnter={(e) =>
                    (e.target.style.backgroundColor = COLORS.selectElementHover)
                  }
                  onMouseLeave={(e) =>
                    (e.target.style.backgroundColor =
                      String(value) === String(item.id)
                        ? COLORS.selectElementHover
                        : "transparent")
                  }
                >
                  {item.name}
                </div>
              ))
            ) : (
              <div style={styles.noItemsFoundText}>No items found...</div>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};

export default SearchableSelect;
