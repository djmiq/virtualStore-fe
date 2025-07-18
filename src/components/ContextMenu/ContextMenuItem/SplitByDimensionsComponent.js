import React, { useState } from "react";
import "./SplitByDimensionsComponent.scss";

// Komponent SplitByDimensionsComponent
export const SplitByDimensionsComponent = (props) => {
  // Destrukturyzacja propsów
  const { setContextMenuAction } = props;
  // Definiowanie stanu floors z początkową wartością 2
  const [floors, setFloors] = useState(2);

  // Funkcja obsługująca kliknięcie przycisku
  const startSplit = () => {
    setContextMenuAction({ type: "splitByDimensions", value: floors });
  };

  return (
    <div>
      {/* Pole wejściowe do wprowadzania liczby pięter */}
      <input
        className="floors-input"
        type="number"
        min="1"
        max="10"
        value={floors}
        onChange={(e) => {
          const value = parseInt(e.target.value) || 1;
          setFloors(Math.max(1, Math.min(10, value)));
        }}
      />
      {/* Przycisk do zwiększania liczby pięter */}
      <button
        className="button-style"
        onClick={() => setFloors(Math.min(10, floors + 1))}
      >
        +
      </button>
      {/* Przycisk do zmniejszania liczby pięter */}
      <button
        className="button-style"
        onClick={() => setFloors(Math.max(1, floors - 1))}
      >
        -
      </button>
      <button
        className="enable-style"
        onClick={startSplit}
        style={{ backgroundColor: "green", color: "white", fontWeight: "bold" }}
      >
        PODZIEL
      </button>
    </div>
  );
}; 