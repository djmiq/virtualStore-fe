import { DoubleSide } from "three";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";

export const Shelf = (props) => {
  const {
    depthObj,
    widthObj,
    heightObj,
    level,
    numberShelf,
    shelfData,
    material,
  } = props;
  function randomNumber() {
    return Math.floor(Math.random() * 4) + 1;
  }

  const texture = useTexture({
    map: `/img/${randomNumber()}.jpg`,
  });

  material.side = THREE.DoubleSide;
  material.blending = THREE.NoBlending;
  material.needsUpdate = true;

  const calcYPos =
    heightObj / 2 -
    heightObj / numberShelf / 2 -
    level * (heightObj / numberShelf);
  const columns = shelfData.positions;
  let columnsList = [];

  if (columns.length > 0) {
    columns.forEach((item, key) => {
      columnsList.push(
        <mesh
          key={key}
          position={[
            -(widthObj / 2) + item.w / 100 / 2 + (key * item.w) / 100,
            calcYPos,
            depthObj / 2,
          ]}
          rotation={[0, 0, 0]}
          scale={[1, 1, 1]}
          material={material}
        >
          <planeGeometry
            args={[item.w / 100 - 0.025, shelfData.h / 100 - 0.025]}
            position={[-1, 0, 0]}
          />
          <meshStandardMaterial {...texture} side={DoubleSide} />
        </mesh>
      );
    });
  }

  return <>{columnsList}</>;
};
