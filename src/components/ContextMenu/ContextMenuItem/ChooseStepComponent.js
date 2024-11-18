import React from "react";
import "./ChooseStepComponent.scss";

// Komponent ChooseStepComponent
export const ChooseStepComponent = (props) => {
  // Destrukturyzacja propsów
  const {
    step,
    setStep,
    setContextMenuAction,
    setContextMenuActionValue,
    copingQueue,
    setCopingQueue,
  } = props;

  // Funkcja obsługująca kliknięcie przycisku
  const startCopy = () => {
    setContextMenuAction(setContextMenuActionValue); // Ustawia akcję menu kontekstowego
  };

  return (
    <div>
      {/* Pole wejściowe do wprowadzania liczby */}
      x
      <input
        className="quantity"
        type="number"
        value={copingQueue}
        onChange={(e) => {
          setCopingQueue(e.target.value);
        }}
      />
      {/* Przycisk ustawiający krok na -2 */}
      <button
        className={`${step === -2 ? "enable-style" : "button-style"}`}
        onClick={() => setStep(-2)}
      >
        -2
      </button>
      {/* Przycisk ustawiający krok na -1 */}
      <button
        className={`${step === -1 ? "enable-style" : "button-style"}`}
        onClick={() => setStep(-1)}
      >
        -1
      </button>
      {/* Przycisk ustawiający krok na 1 */}
      <button
        className={`${step === 1 ? "enable-style" : "button-style"}`}
        onClick={() => setStep(1)}
      >
        +1
      </button>
      {/* Przycisk ustawiający krok na 2 */}
      <button
        className={`${step === 2 ? "enable-style" : "button-style"}`}
        onClick={() => setStep(2)}
      >
        +2
      </button>
      <button
        className="enable-style"
        onClick={startCopy}
        style={{ backgroundColor: "green", color: "white", fontWeight: "bold" }}
      >
        KOPIUJ
      </button>
    </div>
  );
};
