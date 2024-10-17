import React from "react";
import { Object } from "../Objects/Object";

export const AddItemToCanvas = (props) => {
  props.setObjectOnCanvas((prevState) => {
    prevState = prevState.filter((item) => item.key !== props.uniqueId);
    return [
      ...prevState,
      <Object
        key={props.key}
        uniqueId={props.shapeUid}
        shapeId={props.shapeId}
        address={props.address}
        department={props.department}
        shape={props.shape}
        color={props.color}
        position={props.position}
        allObjects={props.allObjects}
        editMode={props.editMode}
        rotation={props.rotation}
        sectionId={props.sectionId}
        sectionColors={props.sectionColors}
        duplicate={props.duplicate}
        selected={props.selected}
        addressOnly={props.addressOnly}
      />,
    ];
  });
};
