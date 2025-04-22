import { useState } from "react";

export const useSelectionState = () => {
  const [selected, setSelected] = useState([]);
  const [objectOnCanvas, setObjectOnCanvas] = useState([]);
  const [transformControlsMode, setTransformControlsMode] =
    useState("translate");
  const [showX, setShowX] = useState(true);
  const [showY, setShowY] = useState(true);
  const [showZ, setShowZ] = useState(true);

  return {
    selected,
    setSelected,
    objectOnCanvas,
    setObjectOnCanvas,
    transformControlsMode,
    setTransformControlsMode,
    showX,
    setShowX,
    showY,
    setShowY,
    showZ,
    setShowZ,
  };
};
