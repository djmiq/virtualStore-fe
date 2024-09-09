import React, { useRef, useEffect } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { toast } from "react-toastify";

const CameraController = ({ targetAddress, sceneData, setSelected }) => {
  const { camera } = useThree();
  const targetRef = useRef();

  useEffect(() => {
    if (sceneData && targetAddress) {
      let elements = [];
      sceneData.children.forEach((child) => {
        if (child.type === "Group" && child.children.length > 0) {
          elements = child.children;
        }
      });

      const targetElement = elements.find(
        (child) => child.userData.address === targetAddress
      );

      if (targetElement) {
        targetRef.current = targetElement;
        camera.lookAt(targetElement.position);
        setSelected([targetElement]);
      } else {
        toast(`Nie znaleziono elementu z adresem ${targetAddress}`, {
          type: "error",
          autoClose: 1000,
        });
      }
    }
  }, [sceneData, targetAddress, camera]);

  useFrame(() => {
    if (targetRef.current) {
      const targetPosition = targetRef.current.position;
      camera.lookAt(targetPosition);
      const offset = 5; // 3 meters
      camera.position.set(
        targetPosition.x,
        targetPosition.y + offset,
        targetPosition.z
      );
    }
  });

  return null;
};

export default CameraController;
