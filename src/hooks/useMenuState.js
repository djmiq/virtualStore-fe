import { useState } from "react";

export const useMenuState = () => {
  const [rightMenuOpened, setRightMenuOpened] = useState(false);
  const [leftMenuOpened, setLeftMenuOpened] = useState(false);
  const [addItemModalOpen, setAddItemModalOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState({});
  const [advancedMenuActive, setAdvancedMenuActive] = useState(false);

  return {
    rightMenuOpened,
    setRightMenuOpened,
    leftMenuOpened,
    setLeftMenuOpened,
    addItemModalOpen,
    setAddItemModalOpen,
    contextMenu,
    setContextMenu,
    advancedMenuActive,
    setAdvancedMenuActive,
  };
};
