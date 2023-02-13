import React from "react";
export const ChooseStepComponent = (props) => {
  const { step, setStep, setContextMenuAction, setContextMenuActionValue } =
    props;

  const buttonStyle = {
    cursor: "pointer",
    backgroundColor: "grey",
  };

  const enableStyle = {
    backgroundColor: "white",
    cursor: "pointer",
  };

  const copyHandler = (step) => {
    setStep(step);
    setContextMenuAction(setContextMenuActionValue);
  };

  return (
    <div>
      <button
        style={step === -2 ? enableStyle : buttonStyle}
        onClick={() => copyHandler(-2)}
      >
        -2
      </button>
      <button
        style={step === -1 ? enableStyle : buttonStyle}
        onClick={() => copyHandler(-1)}
      >
        -1
      </button>
      <button
        style={step === 1 ? enableStyle : buttonStyle}
        onClick={() => copyHandler(1)}
      >
        +1
      </button>

      <button
        style={step === 2 ? enableStyle : buttonStyle}
        onClick={() => copyHandler(2)}
      >
        +2
      </button>
    </div>
  );
};
