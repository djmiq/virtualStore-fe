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
    setCopingQueue,
  } = props;

  // Funkcja obsługująca kliknięcie przycisku
  const copyHandler = (step) => {
    setStep(step); // Ustawia krok
    setContextMenuAction(setContextMenuActionValue); // Ustawia akcję menu kontekstowego
  };

  return (
    <div>
      {/* Pole wejściowe do wprowadzania liczby */}
      x
      <input
        className="quantity"
        type="number"
        defaultValue={1}
        onChange={(e) => {
          setCopingQueue(e.target.value);
        }}
      />
      {/* Przycisk ustawiający krok na -2 */}
      <button
        className={`${step === -2 ? "enable-style" : "button-style"}`}
        onClick={() => copyHandler(-2)}
      >
        -2
      </button>
      {/* Przycisk ustawiający krok na -1 */}
      <button
        className={`${step === -1 ? "enable-style" : "button-style"}`}
        onClick={() => copyHandler(-1)}
      >
        -1
      </button>
      {/* Przycisk ustawiający krok na 1 */}
      <button
        className={`${step === 1 ? "enable-style" : "button-style"}`}
        onClick={() => copyHandler(1)}
      >
        +1
      </button>
      {/* Przycisk ustawiający krok na 2 */}
      <button
        className={`${step === 2 ? "enable-style" : "button-style"}`}
        onClick={() => copyHandler(2)}
      >
        +2
      </button>
    </div>
  );
};
