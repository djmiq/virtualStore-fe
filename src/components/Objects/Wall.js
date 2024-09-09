import { useTexture, TransformControls } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { degToRad } from "three/src/math/MathUtils";
import * as THREE from "three";
import axios from "axios";
import { API_URL2 } from "../../env";

export const Wall = (props) => {
  const { x, y, width, depth, rotation, wallId, shopId, zoneId } = props;
  const wallRef = useRef();
  const texture = useTexture("img/wall.jpg");
  const transformRef = useRef();
  const [isSelected, setIsSelected] = useState(false);

  useEffect(() => {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(width / 2, 1); // Ustawienie powtarzania tekstury
    texture.needsUpdate = true;
  }, [texture, width]);

  useEffect(() => {
    if (transformRef.current) {
      transformRef.current.attach(wallRef.current);
    }

    // Jeżeli wciśnięto DELETE, usuń obiekt
    const handleKeyDown = (event) => {
      if (event.key === "Delete") {
        const body = {
          uidList: [wallId],
        };
        axios.delete(
          API_URL2 + `/VirtualStore/Shop/${shopId}/${zoneId}/walls`,
          {
            data: body,
          }
        );

        if (wallRef.current.uuid === wallId) {
          wallRef.current.parent.remove(wallRef.current);
        }
        setIsSelected(false);
      }
    };
    if (isSelected) {
      window.addEventListener("keydown", handleKeyDown);
    }
    // eslint-disable-next-line
  }, [isSelected]);

  const setNewDimension = (wallId, x, y) => {
    // console.log(wallId, x, y);
  };

  return (
    <>
      <mesh
        ref={wallRef}
        position={[x, 1, y]}
        rotation={[0, degToRad(rotation), 0]}
        onClick={() => setIsSelected(true)}
        uuid={wallId}
      >
        <boxBufferGeometry attach="geometry" args={[width, 2, depth]} />
        <meshStandardMaterial
          attach="material"
          color="#bbb"
          map={texture}
          side={THREE.DoubleSide}
        />
      </mesh>
      {isSelected && (
        <TransformControls
          ref={transformRef}
          onMouseUp={() => setIsSelected(false)}
          onObjectChange={(e) => setNewDimension(wallId, wallRef.current)}
          mode="translate"
          axis="x"
        />
      )}
    </>
  );
};
