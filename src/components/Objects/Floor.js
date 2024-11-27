import React, { useEffect } from "react";
import { useTexture } from "@react-three/drei";

export default function Floor(props) {
  const texture = useTexture("img/floorTile.jpg");

  useEffect(() => {
    texture.wrapS = texture.wrapT = 1000;
    texture.repeat.set(
      props.floorDimensions[0] + 1 * 400,
      props.floorDimensions[1] + 1 * 400
    );
    texture.needsUpdate = true;
  }, [texture]);

  return (
    <mesh
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      position={[props.centerMap[0], 0.125, props.centerMap[1]]}
      uuid="floor"
    >
      <boxBufferGeometry
        attach="geometry"
        args={[
          props.floorDimensions[0] + 1 || 0,
          (props.floorDimensions[1] + 1 || 0) * -1,
          0.25,
        ]}
      />

      {/* <meshStandardMaterial attach="material" color="#ccc" map={texture} /> */}
      <meshStandardMaterial attach="material" color="#ccc" />
    </mesh>
  );
}
