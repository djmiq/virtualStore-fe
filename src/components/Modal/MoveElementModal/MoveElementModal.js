import { useState } from "react";
import "./MoveElementModal.scss";

export const MoveElementModal = (props) => {
  const moveElement = (value, direction, item) => {
    let copyElements = item;
    item.forEach((i) => {
      if (direction === "left") {
        i.translateX(-(value / 100));
      } else if (direction === "right") {
        i.translateX(value / 100);
      }
    });
  };
  return (
    <div className="move-element-container">
      <h5>
        Przesuń w{" "}
        {props.activeMoveItemModal.direction === "left" ? "Lewo" : "Prawo"}
      </h5>
      <input
        type="number"
        step={50}
        defaultValue={0}
        onChange={(event) => {
          moveElement(
            event.target.value,
            props.activeMoveItemModal.direction,
            props.activeMoveItemModal.item
          );
        }}
      />
      <button
        onClick={() => {
          props.setActiveMoveItemModal(null);
        }}
      >
        Zapisz!
      </button>
    </div>
  );
};
