import React, { useState, useEffect } from "react";
import Layout from "./components/Layout";
import Home from "./components/Home";
import Inventory from "./components/tables/inventory/Inventory";
import Writeoffs from "./components/tables/writeoffs/Writeoffs";
import Reorder from "./components/tables/reorder/Reorder";
import Dispatch from "./components/tables/dispatch/Dispatch";
import Zones from "./components/tables/zones/Zones.jsx";
import Logs from "./components/tables/logs/Logs.jsx";
import { buttonStylePrimary, COLORS, inputStyle, textStyle } from "./theme.js";
import FormField from "./components/modals/FormField.jsx";
import api from "./api.js";

function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [isAuthorized, setIsAuthorized] = useState(
    !!localStorage.getItem("warehouse_token"),
  );
  const [user, setUser] = useState(localStorage.getItem("warehouse_username"));
  const [pass, setPass] = useState("");
  const [responseText, setResponceText] = useState("");

  const login = (token) => {
    localStorage.setItem("warehouse_token", token);
    localStorage.setItem("warehouse_username", user);
    setPass("");
    setIsAuthorized(true);
    console.log(user);
  };

  const logout = () => {
    localStorage.removeItem("warehouse_token");
    localStorage.removeItem("warehouse_username");
    setIsAuthorized(false);
    setUser("");
    window.location.href = "/login";
  };

  const handleLogin = async () => {
    const token = btoa(`${user}:${pass}`);
    console.log("Login:", token);
    setResponceText("");

    try {
      localStorage.setItem("warehouse_token", token);
      const response = await api.get("/api/auth/verify");

      if (response.status === 200) login(token);
    } catch (err) {
      console.error("Verification failed", err);
      localStorage.setItem("warehouse_token", "");
    }
  };

  useEffect(() => {
    const disableAuth = (e) => {
      if (e.target.tagName === "INPUT") {
        e.target.setAttribute("autocomplete", "off");
      }
    };

    document.addEventListener("focusin", disableAuth);
    return () => document.removeEventListener("focusin", disableAuth);
  }, []);

  if (!isAuthorized) {
    return (
      <div
        style={{
          maxWidth: "1200px",
          height: "100vh",
          width: "100%",
          margin: "0 auto",
          padding: "0 20px",
          boxSizing: "border-box",
          backgroundColor: COLORS.background,
          alignContent: "center",
          justifyItems: "center",
        }}
      >
        <div
          style={{
            maxWidth: "400px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "20px",
          }}
        >
          <h1 style={{ color: COLORS.textMain }}>Welcome</h1>
          <div>
            <FormField label={"Name"}>
              <input
                onChange={(e) => setUser(e.target.value)}
                style={inputStyle}
              />
            </FormField>
            <FormField label={"Password"}>
              <input
                type="password"
                onChange={(e) => setPass(e.target.value)}
                style={inputStyle}
              />
            </FormField>
            <span
              style={{
                ...textStyle,
                marginBottom: "15px",
                color: COLORS.textError,
              }}
            >
              {responseText}
            </span>
            <button style={buttonStylePrimary} onClick={() => handleLogin()}>
              Log In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    // 2. Pass the state and the setter function to the Layout
    <Layout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      username={user}
      logout={logout}
    >
      {/* 3. Conditional Rendering: Show the component based on activeTab */}
      {activeTab === "home" && <Home />}
      {activeTab === "inventory" && <Inventory />}
      {activeTab === "writeoffs" && <Writeoffs />}
      {activeTab === "reorder" && <Reorder />}
      {activeTab === "dispatch" && <Dispatch />}
      {activeTab === "zones" && <Zones />}
      {activeTab === "logs" && <Logs />}
    </Layout>
  );
}

export default App;
