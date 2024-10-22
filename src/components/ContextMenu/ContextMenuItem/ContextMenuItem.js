import React from "react";
import "./ContextMenuItem.scss";

// Komponent ContextMenuItem
export const ContextMenuItem = (props) => {
  return (
    <div
      // Ustawia klasę CSS na "context-menu-item" oraz dodatkowo "item-disabled", jeśli props.disabled jest true
      className={`context-menu-item ${props.disabled ? "item-disabled" : ""}`}
    >
      {/* Wyświetla ikonę przekazaną w props.icon */}
      {props.icon}
      {/* Wyświetla nazwę elementu przekazaną w props.name */}
      <div className="item-name">{props.name}</div>
      {/* Wyświetla dodatkowe informacje przekazane w props.additional */}
      <div>{props.additional}</div>
    </div>
  );
};
