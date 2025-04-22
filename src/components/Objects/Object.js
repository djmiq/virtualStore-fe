import React, { useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";

export const Object = (props) => {
  const { allObjects, duplicate } = props;
  const objectRef = useRef();
  const [color, setColor] = useState(props.color);
  const [isBlack, setIsBlack] = useState(false);
  let fontSize;

  useEffect(() => {
    if (duplicate) {
      const interval = setInterval(() => {
        setIsBlack((prev) => !prev);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [duplicate]);

  useFrame(() => {
    if (duplicate) {
      setColor(isBlack ? "black" : props.color);
    } else {
      setColor(props.color);
    }
  });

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

  if (!allObjects[props.shape]?.parameters) {
    // console.log("No parameters for shape: ", props);
  }

  if (allObjects[props.shape]?.parameters) {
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
            addressOnly: props.addressOnly,
          }}
          rotation={[0, getRotationZ(props.rotation), 0]}
          ref={objectRef}
          selected={objectRef.current}
          needsUpdate={true}
        >
          <primitive object={allObjects[props.shape]} attach={"geometry"} />
          <meshMatcapMaterial color={color} />
          <Text
            textAlign="center"
            anchorX="center"
            anchorY="middle"
            position={[
              0,
              allObjects[props.shape]?.parameters
                ? allObjects[props.shape].parameters.height / 2 + 0.01
                : 0,
              0,
            ]}
            maxWidth={allObjects[props.shape].parameters.width - 0.1}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={fontSize}
            color={props.selected ? "white" : "black"}
          >
            {props.address}
          </Text>
        </mesh>
      </>
    );
  } else {
    return null;
  }
};
