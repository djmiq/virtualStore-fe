import { useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import { Vector2, Raycaster } from "three";

export default function GetClickedCoords({
  setPOKposition,
  settingPOK,
}: props) {
  const { camera } = useThree();
  const [clickPosition, setClickPosition] = useState([0, 0]);
  const raycaster = useRef(new Raycaster());
  const mouse = useRef(new Vector2());
  const { scene } = useThree();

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
      if (settingPOK) {
        setPOKposition([point.x, point.z]);
      }
    }
  };

  if (settingPOK) {
    // get canvas
    const canvas = document.querySelector("canvas");
    if (!canvas) {
      return;
    }
    // clickdown
    canvas.addEventListener("click", (event) => {
      handleCanvasClick(event);
    });
  } else {
    const canvas = document.querySelector("canvas");
    if (!canvas) {
      return;
    }
    canvas.removeEventListener("click", handleCanvasClick);
  }
}
