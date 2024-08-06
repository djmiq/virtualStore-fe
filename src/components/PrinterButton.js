import React from "react";
import { IoMdPrint } from "react-icons/io";
import "./PrinterButton.scss";

export const PrinterButton = (props) => {
  return (
    <div
      className={`printer-button active`}
      onClick={() => window.print()}
      id="3D-icon"
    >
      <IoMdPrint />
    </div>
  );
};
