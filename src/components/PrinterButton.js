import React from "react";
import { IoMdPrint } from "react-icons/io";
import "./PrinterButton.scss";

export const PrinterButton = (props) => {
  const { setShowExportModal } = props;
  return (
    <div
      className={`printer-button active`}
      onClick={() => {
        setShowExportModal((prev) => !prev);
      }}
      id="3D-icon"
      title="Zapisz zaznaczony obszar jako JPG"
    >
      <IoMdPrint />
    </div>
  );
};
