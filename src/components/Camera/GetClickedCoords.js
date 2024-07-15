import { useThree } from "@react-three/fiber";
import { useRef } from "react";
import { Vector2, Raycaster } from "three";

export default function GetClickedCoords(props) {
  const { camera } = useThree();
  const raycaster = useRef(new Raycaster());
  const mouse = useRef(new Vector2());
  const { scene } = useThree();
  const { setPointA, setPointB } = props;

  let points = [null, null];

  const handleCanvasClick = (event) => {
    const { clientX, clientY } = event;
    // Przelicz współrzędne myszy na zakres od -1 do 1
    mouse.current.x = (clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(clientY / window.innerHeight) * 2 + 1;

    // Ustaw raycaster
    raycaster.current.setFromCamera(mouse.current, camera);

    // Sprawdź, czy promień przecina się z obiektami w scenie
    const intersects = raycaster.current.intersectObjects(scene.children, true);

    if (intersects.length > 0) {
      // Ustaw współrzędne przecięcia jako współrzędne kliknięcia w świecie
      const { point } = intersects[0];
      if (points[0] === null) {
        points[0] = point;
      } else {
        if (points[0] === point) {
          return;
        } else {
          points[1] = point;
          setPointA(points[0]);
          setPointB(points[1]);
        }
      }
    }
  };

  if (true) {
    // get canvas
    const canvas = document.querySelector("canvas");
    if (!canvas) {
      return;
    }
    // clickdown
    canvas.addEventListener("click", (event) => {
      handleCanvasClick(event);
    });
  }
}
