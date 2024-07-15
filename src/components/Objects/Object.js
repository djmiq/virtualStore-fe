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

  const getRotationZ = (rotation) => {
    return (rotation * Math.PI) / 180;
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

        {/* <RoundedBox
          args={[
            allObjects[props.shape].parameters.width,
            allObjects[props.shape].parameters.height,
            allObjects[props.shape].parameters.depth,
            0.05,
            4,
          ]}
        >
          <meshMatcapMaterial color={props.color} />
        </RoundedBox> */}
        <meshMatcapMaterial color={props.color} />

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
