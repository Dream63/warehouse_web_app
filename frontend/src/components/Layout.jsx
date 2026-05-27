import React, { useState } from "react";
import { buttonStyleSecondary, COLORS, textStyle } from "../theme";
import { useEffect } from "react";
import HomeIcon from "../assets/icons/home.png";
import InventoryIcon from "../assets/icons/inventory.png";
import LogoutIcon from "../assets/icons/logout.png";
import LogsIcon from "../assets/icons/logs.png";
import ZonesIcon from "../assets/icons/zones.png";
import ReorderIcon from "../assets/icons/reorder.png";
import WriteoffIcon from "../assets/icons/writeoff.png";
import DispatchIcon from "../assets/icons/dispatch.png";
import RightArrowIcon from "../assets/icons/right.png";
import LeftArrowIcon from "../assets/icons/left.png";
import WarehouseIcon from "../assets/icons/warehouse.png";

const Layout = ({ children, activeTab, setActiveTab, username, logout }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    username = username?.trim() || "Admin";
  }, [username]);

  // Styling constants

  const sidebarWidth = isCollapsed ? "50px" : "180px";

  const menuItems = [
    {
      id: "home",
      label: "Dashboard",
      icon: <img style={iconStyle} src={HomeIcon} alt="home" />,
    },
    {
      id: "inventory",
      label: "Inventory",
      icon: <img style={iconStyle} src={InventoryIcon} alt="home" />,
    },
    {
      id: "reorder",
      label: "Reorder",
      icon: <img style={iconStyle} src={ReorderIcon} alt="home" />,
    },
    {
      id: "writeoffs",
      label: "Write-Offs",
      icon: <img style={iconStyle} src={WriteoffIcon} alt="home" />,
    },
    {
      id: "dispatch",
      label: "Dispatch",
      icon: <img style={iconStyle} src={DispatchIcon} alt="home" />,
    },
    {
      id: "logs",
      label: "Activity Logs",
      icon: <img style={iconStyle} src={LogsIcon} alt="home" />,
    },
    {
      id: "zones",
      label: "Zones",
      icon: <img style={iconStyle} src={ZonesIcon} alt="home" />,
    },
  ];

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        backgroundColor: COLORS.background,
      }}
    >
      {/* SIDEBAR */}
      <nav style={sidebar(sidebarWidth)}>
        {/* Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          style={{
            ...sidebarButton,
            fontSize: "1.2rem",
            justifyContent: "center",
            padding: "4px 0",
            marginBottom: "40px",
          }}
        >
          <img
            style={iconStyle}
            src={isCollapsed ? RightArrowIcon : LeftArrowIcon}
            alt="home"
          />
        </button>

        {/* Logo Section */}
        <div style={{ marginBottom: "40px" }}>
          <h2
            style={{
              margin: 0,
              fontSize: isCollapsed ? "1.8rem" : "1.8rem",
              color: COLORS.textMain,
              height: "35px",
            }}
          >
            {isCollapsed ? (
              <img
                style={{
                  width: "40px",
                  height: "40px",
                  opacity: "0.6",
                }}
                src={WarehouseIcon}
                alt="home"
              />
            ) : (
              "Warehouse"
            )}
          </h2>
        </div>

        {/* Navigation Links */}
        <ul
          style={{
            listStyle: "none",
            width: "100%",
            padding: "0",
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {menuItems.map((item) => (
            <li
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                ...sidebarButton,
              }}
            >
              {item.icon}

              {!isCollapsed && (
                <span
                  style={{
                    width: "8rem",
                    textAlign: "center",
                    fontSize: "1rem",
                  }}
                >
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ul>

        {/* User Profile Section (Bottom) */}
        <div
          style={{
            marginTop: "auto",
            padding: "15px 5px",
            display: "flex",
            alignItems: "center",
            justifyContent: "left",
            gap: "12px",
            width: "100%",
          }}
        >
          <div
            style={{
              padding: "5px",
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              backgroundColor: COLORS.primaryDark,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "bold",
              flexShrink: 0,
            }}
          >
            {username?.slice(0, 1).toUpperCase()}
          </div>
          {!isCollapsed && (
            <div
              style={{
                display: "inline-block",
                margin: "0 auto",
                overflow: "hidden",
                color: COLORS.textMain,
              }}
            >
              <div
                style={{
                  ...textStyle,

                  fontWeight: "bold",
                  fontSize: "1.2rem",
                }}
              >
                {username}
              </div>
            </div>
          )}
        </div>

        {/* Logout */}
        <div
          onClick={() => logout()}
          style={{
            ...sidebarButton,
          }}
        >
          <img style={iconStyle} src={LogoutIcon} alt="home" />
          {!isCollapsed && (
            <span
              style={{
                width: "7rem",
                textAlign: "center",
                fontSize: "1rem",
              }}
            >
              Log out
            </span>
          )}
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main style={{ flex: 1, padding: "40px", overflowY: "auto" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>{children}</div>
      </main>
    </div>
  );
};

const sidebarButton = {
  color: COLORS.textMain,
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "10px",
  width: "100%",
  alignItems: "center",
  cursor: "pointer",
  borderRadius: "10px",
  border: "1px solid " + COLORS.dividerDark,
  backgroundColor: COLORS.sidebar_button,
};

const iconStyle = {
  width: "30px",
  height: "30px",
  padding: "5px 10px",
  opacity: "0.6",
};

const sidebar = (width) => {
  return {
    transition: "width 0.3s ease, padding 0.3s ease",
    width: width,
    backgroundColor: COLORS.sidebar,
    color: "white",
    padding: "20px 15px",
    display: "flex",
    alignItems: "center",
    flexDirection: "column",
    overflowX: "hidden",
    whiteSpace: "nowrap",
    borderRight: "1px solid " + COLORS.dividerDark,
  };
};

export default Layout;
