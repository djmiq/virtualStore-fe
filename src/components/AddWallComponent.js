import { useEffect, useRef, useState } from "react";
import {
  Vector2,
  Raycaster,
  Vector3,
  BoxGeometry,
  MeshBasicMaterial,
  Mesh,
} from "three";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { radToDeg } from "three/src/math/MathUtils";
import axios from "axios";
import { API_URL2 } from "../env";

export const AddWallComponent = (props) => {
  const raycaster = useRef(new Raycaster());
  const mouse = useRef(new Vector2());
  const { scene, camera } = useThree();

  const [pointA, setPointA] = useState(null);
  const [pointB, setPointB] = useState(null);
  const { shopId, zoneId, setWalls } = props;

  useEffect(() => {
    if (pointA && pointB) {
      createCuboidBetweenPoints(pointA, pointB);
    }
  }, [pointA, pointB]);

  const handleCanvasClick = (event) => {
    const { clientX, clientY } = event;
    // Convert mouse coordinates to normalized device coordinates (NDC)
    mouse.current.x = (clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(clientY / window.innerHeight) * 2 + 1;

    // Set the raycaster
    raycaster.current.setFromCamera(mouse.current, camera);

    // Check for intersections with objects in the scene
    const intersects = raycaster.current.intersectObjects(scene.children, true);

    if (intersects.length > 0) {
      // Set the intersection point as the click position in the world
      const { point } = intersects[0];
      if (pointA === null) {
        setPointA(point);
      } else {
        if (pointA.equals(point)) {
          return;
        } else {
          setPointB(point);
        }
      }
    }
  };

  const createCuboidBetweenPoints = (pointA, pointB) => {
    const distance = pointA.distanceTo(pointB);
    const midPoint = new Vector3()
      .addVectors(pointA, pointB)
      .multiplyScalar(0.5);

    const direction = new Vector3().subVectors(pointB, pointA).normalize();
    const axis = new Vector3(1, 0, 0); // Assume we want the cuboid to be aligned with the X axis

    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      axis,
      direction
    );

    const geometry = new BoxGeometry(distance, 0.2, 2); // Width is distance, height and depth are arbitrary (1)
    const material = new MeshBasicMaterial({ color: 0x00ff00 });
    const cuboid = new Mesh(geometry, material);

    cuboid.position.copy(midPoint);
    cuboid.setRotationFromQuaternion(quaternion);
    // cuboid.rotateY(Math.PI / 2);
    cuboid.translateY(1); // Move the cuboid up by half of its height
    cuboid.rotateX(Math.PI / 2); // Rotate the cuboid 90 degrees around the Y axis
    // add uuid
    // scene.add(cuboid);
    sendWallToApi(cuboid);
    setPointA(pointB);
    setPointB(null);
  };

  useEffect(() => {
    const canvas = document.querySelector("canvas");
    if (canvas) {
      canvas.addEventListener("click", handleCanvasClick);
      return () => {
        canvas.removeEventListener("click", handleCanvasClick);
      };
    }
  }, [handleCanvasClick]);

  const sendWallToApi = (cuboid) => {
    // Send the cuboid to the API
    const body = {
      walls: [
        {
          x: Number(cuboid.position.x * 100 * -1).toFixed(0),
          y: Number(cuboid.position.z * 100).toFixed(0),
          width: Number(cuboid.geometry.parameters.width * 100).toFixed(0),
          depth: 20,
          rotation: 360 - 180 - Number(radToDeg(cuboid.rotation.z)).toFixed(0),
        },
      ],
    };

    axios
      .put(API_URL2 + `/VirtualStore/Shop/${shopId}/${zoneId}/walls`, body)
      .then((response) => {
        setWalls((prev) => {
          const item = {
            wallId: response.data.addedUidList[0],
            x: Number(cuboid.position.x * 100 * -1).toFixed(0),
            y: Number(cuboid.position.z * 100).toFixed(0),
            width: Number(cuboid.geometry.parameters.width * 100).toFixed(0),
            depth: 20,
            rotation:
              360 - 180 - Number(radToDeg(cuboid.rotation.z)).toFixed(0),
          };
          return [...prev, item];
        });
      });
  };

  return null;
};
