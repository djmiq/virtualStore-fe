import { useThree } from "@react-three/fiber";
import { useRef } from "react";
import { Vector2, Raycaster } from "three";

// Komponent GetClickedCoords
export default function GetClickedCoords(props) {
  // Pobieranie kamery i sceny z kontekstu Three.js
  const { camera, scene } = useThree();
  // Referencja do raycastera
  const raycaster = useRef(new Raycaster());
  // Referencja do wektora myszy
  const mouse = useRef(new Vector2());
  // Destrukturyzacja propsów
  const { setPointA, setPointB, mode } = props;

  // Tablica do przechowywania punktów kliknięcia
  let points = [null, null];

  // Funkcja obsługująca kliknięcie na kanwie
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
        if (mode === "oneLocation") {
          setPointA(points[0]);
        }
      } else {
        if (points[0] === point) {
          return;
        } else {
          points[1] = point;
          if (mode === "oneLocation") {
            setPointA(points[0]);
          } else {
            setPointA(points[0]);
            setPointB(points[1]);
          }
        }
      }
    }
  };

  // Dodanie nasłuchiwania na kliknięcie na kanwie
  if (true) {
    // Pobierz element kanwy
    const canvas = document.querySelector("canvas");
    if (!canvas) {
      return;
    }
    // Dodaj nasłuchiwanie na kliknięcie
    canvas.addEventListener("click", (event) => {
      handleCanvasClick(event);
    });
  }
}
