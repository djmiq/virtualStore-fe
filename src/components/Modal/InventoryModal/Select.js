import React, { useEffect, useState } from "react";
import { MdExpandMore } from "react-icons/md";

export const Select = ({ items, onChangeValue }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [selected, setSelected] = useState("Policzone");

  useEffect(() => {
    onChangeValue(selected);
  }, [selected]);

  return (
    <div style={{ display: "flex", position: "relative" }}>
      <div
        style={{
          padding: 8,
          border: "1px solid #555",
          borderRadius: 8,
          flex: 1,
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
        }}
        onClick={() => setCollapsed(!collapsed)}
      >
        <div
          style={{
            width: 8,
            height: 8,
            backgroundColor: "white",
            borderRadius: 8,
            marginRight: 8,
          }}
        >
          {" "}
        </div>
        <div style={{ flex: 1 }}>{selected.statusName}</div>
        <div>
          {" "}
          <MdExpandMore size={15} />{" "}
        </div>
      </div>
      {collapsed && (
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 0,
            right: 0,
            border: "1px solid #555",
            borderRadius: 8,
            overflow: "hidden",
            backgroundColor: "#333",
          }}
        >
          {items &&
            items.length > 0 &&
            items.map((item) => (
              <div
                key={item.statusId}
                style={{
                  padding: 8,
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: item.statusName === selected ? "#666" : "",
                  cursor: "pointer",
                }}
                onClick={() => {
                  setSelected(item);
                  setCollapsed(false);
                }}
              >
                <div
                  style={{
                    width: 8,
                    height: 8,
                    backgroundColor: item.color || "white",
                    borderRadius: 8,
                    marginRight: 8,
                  }}
                >
                  {" "}
                </div>
                {item.statusName}
              </div>
            ))}
        </div>
      )}
    </div>
  );
};
