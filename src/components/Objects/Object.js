import React from "react";
import * as THREE from "three";
import { Text, Edges } from "@react-three/drei";

export const Object = (props) => {
  let fontSize;

  const allObjects = {
    regal_133x78: new THREE.BoxGeometry(1.33, 1.8, 0.78),
    regal_133x48: new THREE.BoxGeometry(1.33, 1.8, 0.48),
    regal_133x38: new THREE.BoxGeometry(1.33, 1.8, 0.38),
    regal_80x38: new THREE.BoxGeometry(0.8, 1.8, 0.38),
    regal_45x38: new THREE.BoxGeometry(0.45, 1.8, 0.38),
    regal_67x48: new THREE.BoxGeometry(0.67, 1.8, 0.48),
    regal_100x28: new THREE.BoxGeometry(1, 1.8, 0.28),
    regal_80x28: new THREE.BoxGeometry(0.8, 1.8, 0.28),
  };

  function componentToHex(c) {
    var hex = c.toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  }

  const colorRGB = componentToHex(props.color);

  function setContrastTextColor(rgb) {
    let sum = Math.round(
      (parseInt(rgb[0]) * 299 +
        parseInt(rgb[1]) * 587 +
        parseInt(rgb[2]) * 114) /
        1000
    );
    return sum < 127 ? "white" : "black";
  }

  if (props.address.length === 8) {
    fontSize = 0.23;
  } else if (props.address.length === 11) {
    fontSize = 0.18;
  } else {
    fontSize = 0.12;
  }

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
        }}
        rotation={[props.rX, props.rY, props.rZ]}
      >
        <primitive object={allObjects[props.shape]} attach={"geometry"} />
        <meshPhongMaterial
          wireframeLinecap="square"
          emissive={"#" + props.color}
          shininess={10}
          color={"#" + props.color}
        />
        <Edges />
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
          color={setContrastTextColor(colorRGB)}
        >
          {props.address}
        </Text>
      </mesh>
    </>
  );
};
