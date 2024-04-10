import React from "react";
import { Text } from "@react-three/drei";
import { useRef } from "react";

export const Object = (props) => {
  const { allObjects } = props;
  const objectRef = useRef();
  let fontSize;

  if (props.address && props.address.length === 8) {
    fontSize = 0.23;
  } else if (props.address && props.address.length === 9) {
    fontSize = 0.22;
  } else if (props.address && props.address.length === 11) {
    fontSize = 0.18;
  } else {
    fontSize = 0.12;
  }
  let sideBorder = props.attributes ? props.attributes[0].value : "Brak";

  const getRotationZ = (rotation) => {
    if (rotation === 0) {
      return Math.PI;
    } else if (rotation === 90) {
      return -Math.PI / 2;
    } else if (rotation === 180) {
      return 0;
    } else if (rotation === 270) {
      return -(3 * Math.PI) / 2;
    } else {
      return rotation * (Math.PI / 180);
    }
  };

  return (
    <>
      <mesh
        {...props}
        uuid={props.uniqueId}
        userData={{
          objectId: props.uniqueId,
          shapeId: props.shapeId,
          address: props.address,
          department: props.department,
          color: props.color,
          attributes: props.attributes,
        }}
        rotation={[0, getRotationZ(props.rotation), 0]}
        ref={objectRef}
        needsUpdate={true}
      >
        <primitive object={allObjects[props.shape]} attach={"geometry"} />
        {/* <meshBasicMaterial color={"#" + props.color} /> */}
        <meshMatcapMaterial color="#EEF5FB" />

        {
          <Text
            textAlign="center"
            anchorX="center"
            anchorY="middle"
            position={[
              0,
              allObjects[props.shape].parameters.height / 2 + 0.01,
              0,
            ]}
            maxWidth={allObjects[props.shape].parameters.width - 0.1}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={fontSize}
            color="black"
          >
            {props.address}
          </Text>
        }
      </mesh>
    </>
  );
};
