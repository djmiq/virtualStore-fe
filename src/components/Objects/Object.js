import React, { useState } from "react";
import * as THREE from "three";
import { Text, useIntersect, useTexture } from "@react-three/drei";
import { Shelf } from "./Shelf";
import { useRef } from "react";
import { useThree } from "@react-three/fiber";

export const Object = (props) => {
  const { shelfs, catalogueRows, allObjects } = props;
  const visible = useRef(false);
  const objectRef = useIntersect((isVisible) => (visible.current = isVisible));
  const [shelfObjects, setShelfObjects] = useState({});

  const state = useThree();
  let shelfList = [];
  let fontSize;

  let zoom = state.camera.zoom;

  if (catalogueRows && catalogueRows.length > 0) {
    catalogueRows.forEach((item) => {
      allObjects[item.name] = new THREE.BoxGeometry(
        item.width / 100,
        item.height / 100,
        item.depth / 100
      );
    });
  }

  const texture = useTexture("img/1.jpg");
  texture.encoding = THREE.sRGBEncoding;
  const material = new THREE.MeshStandardMaterial({
    map: texture,
  });
  shelfs.forEach((item, key) => {
    shelfList.push(
      <Shelf
        depthObj={allObjects[props.shape].parameters.depth + 0.01}
        widthObj={allObjects[props.shape].parameters.width + 0.05}
        heightObj={allObjects[props.shape].parameters.height}
        position={[0, 0, 0]}
        level={key}
        shelfData={item}
        numberShelf={shelfs.length}
        key={key}
        material={material}
        visible={zoom > 230 ? true : false}
        shelfObjects={shelfObjects}
        setShelfObjects={setShelfObjects}
      />
    );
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
        // visible={zoom > 55 ? true : false}
      >
        <primitive object={allObjects[props.shape]} attach={"geometry"} />
        <meshPhongMaterial color={"#" + props.color} />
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
        {/* {shelfList} */}
      </mesh>
    </>
  );
};
