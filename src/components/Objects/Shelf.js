import { DoubleSide } from "three";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";

export const Shelf = (props) => {
  const {
    depthObj,
    widthObj,
    heightObj,
    level,
    numberShelf,
    shelfData,
    material,
    shelfObjects,
    setShelfObjects,
  } = props;

  const state = useThree();
  const zoom = state.camera.zoom;

  function randomNumber() {
    return Math.floor(Math.random() * 4) + 1;
  }

  const texture = useTexture({
    map: `img/${randomNumber()}.jpg`,
  });

  material.side = THREE.DoubleSide;

  const calcYPos =
    heightObj / 2 -
    heightObj / numberShelf / 2 -
    level * (heightObj / numberShelf);
  const columns = shelfData.positions;
  let columnsList = [];

  if (columns.length > 0) {
    columns.forEach((item, key) => {
      const w = item.w / 100 - 0.035;
      const h = shelfData.h / 100 - 0.025;
      if (shelfObjects[`shelf_${w}_${h}`] === undefined) {
        let copyShelfObjects = shelfObjects;
        copyShelfObjects[`shelf_${w}_${h}`] = new THREE.PlaneGeometry(w, h);
        setShelfObjects(copyShelfObjects);
      }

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
          visible={zoom > 230 ? true : false}
          geometry={shelfObjects[`shelf_${w}_${h}`]}
        >
          <meshStandardMaterial {...texture} side={DoubleSide} />
        </mesh>
      );
    });
  }

  return <>{columnsList}</>;
};
