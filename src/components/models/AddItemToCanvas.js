import React from "react";
import { Object } from "../Objects/Object";
import { AnimatedFloor } from "../Objects/AnimatedFloor";

export const AddItemToCanvas = (props) => {
  props.setObjectOnCanvas((prevState) => {
    prevState = prevState.filter((item) => item.key !== props.uniqueId);
    
    // Sprawdź czy to jest piętro (ma floorIndex)
    if (props.floorIndex !== undefined) {
      return [
        ...prevState,
        <AnimatedFloor
          key={props.key}
          uniqueId={props.shapeUid}
          shapeId={props.shapeId}
          address={props.address}
          department={props.department}
          shape={props.shape}
          color={props.color}
          position={props.position}
          geometry={props.geometry}
          editMode={props.editMode}
          rotation={props.rotation}
          sectionId={props.sectionId}
          sectionColors={props.sectionColors}
          duplicate={props.duplicate}
          selected={props.selected}
          addressOnly={props.addressOnly}
          showAllSides={props.showAllSides}
          floorIndex={props.floorIndex}
          totalFloors={props.totalFloors}
          allObjects={props.allObjects}
          canvasObjects={[...prevState]}
        />,
      ];
    } else {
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
          geometry={props.geometry}
          editMode={props.editMode}
          rotation={props.rotation}
          sectionId={props.sectionId}
          sectionColors={props.sectionColors}
          duplicate={props.duplicate}
          selected={props.selected}
          addressOnly={props.addressOnly}
          showAllSides={props.showAllSides}
          allObjects={props.allObjects}
          canvasObjects={[...prevState]}
        />,
      ];
    }
  });
};
