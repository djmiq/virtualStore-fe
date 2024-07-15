import { useTexture } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { degToRad } from "three/src/math/MathUtils";
import * as THREE from "three";

export const Wall = (props) => {
  const { x, y, width, depth, rotation } = props;
  const wallRef = useRef();
  const texture = useTexture("img/wall.jpg");

  useEffect(() => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    // texture.repeat.set(4, 1);
    texture.needsUpdate = true;
  }, [texture]);

  return (
    <group
      ref={wallRef}
      position={[x, 1, y]}
      rotation={[0, degToRad(rotation), 0]}
    >
      <mesh>
        <boxBufferGeometry attach="geometry" args={[width, 2, depth]} />
        <meshStandardMaterial
          attach="material"
          color="#bbb"
          map={texture}
          // Ustawienie powtarzania tekstury
          repeat={[width / 2, 1]}
          side={2}
          // Ustawienie właściwości wrapowania tekstury
          wrapS={"RepeatWrapping"}
          wrapT={"RepeatWrapping"}
        />
      </mesh>
    </group>
  );
};
