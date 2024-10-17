import { useFrame } from "@react-three/fiber";
import { useState, useEffect } from "react";

const ArrowMoveItems = ({ selected }) => {
  const [step, setStep] = useState(0.005); // Wielkość kroku
  const [keysPressed, setKeysPressed] = useState({
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
  });

  // If shift then step = 0.1
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Shift") {
        setStep(0.1);
      }
    };

    const handleKeyUp = (event) => {
      if (event.key === "Shift") {
        setStep(0.005);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Dodajemy zdarzenia keydown i keyup, aby śledzić wciśnięte klawisze
  useEffect(() => {
    const handleKeyDown = (event) => {
      setKeysPressed((prev) => ({ ...prev, [event.key]: true }));
    };

    const handleKeyUp = (event) => {
      setKeysPressed((prev) => ({ ...prev, [event.key]: false }));
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Używamy useFrame do aktualizowania pozycji obiektów w każdej klatce
  useFrame(() => {
    if (selected && selected.length > 0) {
      selected.forEach((item) => {
        let { x, y, z } = item.position;

        // Sprawdzamy wciśnięcie klawiszy strzałek
        if (keysPressed.ArrowUp) {
          z += step;
        }
        if (keysPressed.ArrowDown) {
          z -= step;
        }
        if (keysPressed.ArrowLeft) {
          x += step;
        }
        if (keysPressed.ArrowRight) {
          x -= step;
        }

        // Aktualizujemy pozycję obiektu
        item.position.set(x, y, z);
        item.updateMatrix();
      });
    }
  });

  return null; // Komponent nie renderuje żadnego DOM, tylko zarządza ruchem
};

export default ArrowMoveItems;
