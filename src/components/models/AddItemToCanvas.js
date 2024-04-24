import React from "react";
import { Object } from "../Objects/Object";

export const AddItemToCanvas = (props) => {
  props.setObjectOnCanvas((prevState) => [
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
    />,
  ]);
};
