import React from "react";
import { AiOutlineRightCircle } from "react-icons/ai";

// Komponent LeftMenuOpener
export const LeftMenuOpener = (props) => {
  // Destrukturyzacja propsów
  const { setLeftMenuOpened } = props;

  return (
    // Kontener z klasą CSS 'leftMenuTrigger'
    <div className="leftMenuTrigger">
      {/* Ikona AiOutlineRightCircle z obsługą kliknięcia */}
      <AiOutlineRightCircle onClick={() => setLeftMenuOpened(true)} />
    </div>
  );
};
