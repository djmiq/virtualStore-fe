import React from "react";
import * as THREE from "three";
import { Text, Edges, useIntersect, useTexture } from "@react-three/drei";
import { Shelf } from "./Shelf";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

export const Object = (props) => {
  const { shelfs, catalogueRows, allObjects } = props;
  const visible = useRef(false);
  const objectRef = useIntersect((isVisible) => (visible.current = isVisible));

  // useFrame((state, delta) => {
  //   console.log(objectRef);
  // });

  let shelfList = [];
  let fontSize;

  if (catalogueRows && catalogueRows.length > 0) {
    catalogueRows.forEach((item) => {
      allObjects[item.name] = new THREE.BoxGeometry(
        item.width / 100,
        item.height / 100,
        item.depth / 100
      );
    });
  }
  const texture = useTexture("/img/1.jpg");
  texture.encoding = THREE.sRGBEncoding;
  const material = new THREE.MeshStandardMaterial({
    map: texture,
  });
  shelfs.forEach((item, key) => {
    shelfList.push(
      <Shelf
        depthObj={allObjects[props.shape].parameters.depth + 0.01}
        widthObj={allObjects[props.shape].parameters.width}
        heightObj={allObjects[props.shape].parameters.height}
        position={[0, 0, 0]}
        level={key}
        shelfData={item}
        numberShelf={shelfs.length}
        key={key}
        material={material}
      />
    );
  });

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

  if (props.address && props.address.length === 8) {
    fontSize = 0.23;
  } else if (props.address && props.address.length === 11) {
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
        ref={objectRef}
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
        {/* {shelfList} */}
      </mesh>
    </>
  );
};
