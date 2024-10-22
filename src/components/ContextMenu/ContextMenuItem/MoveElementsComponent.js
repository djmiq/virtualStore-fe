import { useState } from "react";
import { BsArrowLeftShort, BsArrowRightShort } from "react-icons/bs";

// Komponent MoveElementsComponent
export const MoveElementsComponent = (props) => {
  // Destrukturyzacja propsów
  const { setContextMenuAction, contextMenuValue } = props;
  // Definiowanie stanu moveValue z początkową wartością 50
  const [moveValue, setMoveValue] = useState(50);

  // Styl ikon używanych w przyciskach
  const MoveElementsIconsStyle = {
    fontSize: "14px",
    margin: 0,
    padding: 0,
  };

  // Styl przycisków do przesuwania elementów
  const MoveElementsButtonStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 2px",
    border: "0",
    borderRadius: "3px",
  };

  // Styl przycisku wyświetlającego wartość przesunięcia
  const MoveElementsValue = {
    borderRadius: "3px",
    margin: "0 2px",
    border: 0,
  };

  // Funkcja obsługująca kliknięcie przycisku przesunięcia w prawo
  const rightClickHandle = () => {
    setMoveValue(moveValue + 50); // Zwiększa wartość przesunięcia o 50
  };

  // Funkcja obsługująca kliknięcie przycisku przesunięcia w lewo
  const leftClickHandle = () => {
    if (moveValue >= 50) {
      setMoveValue(moveValue - 50); // Zmniejsza wartość przesunięcia o 50, jeśli jest większa lub równa 50
    }
  };

  // Funkcja przesuwająca elementy o zadaną wartość
  const moveElements = (value) => {
    setContextMenuAction({ type: contextMenuValue, value: value }); // Ustawia akcję menu kontekstowego z wartością przesunięcia
  };

  return (
    <div style={{ display: "flex", flexWrap: "nowrap" }}>
      {/* Przycisk przesunięcia w lewo */}
      <button style={MoveElementsButtonStyle} onClick={() => leftClickHandle()}>
        <BsArrowLeftShort style={MoveElementsIconsStyle} />
      </button>
      {/* Przycisk wyświetlający wartość przesunięcia */}
      <button style={MoveElementsValue} onClick={() => moveElements(moveValue)}>
        {moveValue}cm
      </button>
      {/* Przycisk przesunięcia w prawo */}
      <button
        style={MoveElementsButtonStyle}
        onClick={() => rightClickHandle()}
      >
        <BsArrowRightShort style={MoveElementsIconsStyle} />
      </button>
    </div>
  );
};
