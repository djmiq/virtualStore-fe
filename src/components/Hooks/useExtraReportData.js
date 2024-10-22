import { useState } from "react";
import * as THREE from "three";

// Hook useExtraReportData
function useExtraReportData(setDataLoading) {
  // Definiowanie stanu extraReportData z początkową wartością null
  const [extraReportData] = useState(null);
  // Definiowanie stanu fontSize z początkową wartością 0
  const [fontSize] = useState(0);

  // Funkcja setColorsAndTexts do ustawiania kolorów i tekstów elementów sceny
  function setColorsAndTexts(sceneData, extraReportData, fontSize) {
    // Sprawdzenie, czy sceneData lub extraReportData są puste
    if (!sceneData || !extraReportData) {
      setDataLoading(false); // Ustawienie stanu ładowania danych na false
      return false; // Zakończenie funkcji
    }
    // Pobieranie dzieci pierwszego elementu sceny
    const currentScene = sceneData.children[0].children;
    // Iteracja po danych raportu
    extraReportData.forEach((item) => {
      // Filtrowanie elementów sceny na podstawie unikalnego identyfikatora
      currentScene
        .filter((el) => el.uuid === item.uniqueId)
        .forEach((el) => {
          // Ustawianie koloru materiału elementu
          el.material.color = new THREE.Color(item.dataColor);
          el.material.emissive = new THREE.Color(item.dataColor);
          // Ustawianie tekstu i rozmiaru czcionki pierwszego dziecka elementu
          el.children[0].text = `${
            item.display0 && item.display0.length > 0
              ? item.display0 + "\n"
              : ""
          } ${
            item.display1 && item.display1.length > 0
              ? item.display1 + "\n"
              : ""
          } ${item.display2 && item.display2.length > 0 ? item.display2 : ""}`;
          el.children[0].fontSize = fontSize / 100;
        });
      setDataLoading(false); // Ustawienie stanu ładowania danych na false
    });
  }

  // Zwracanie stanu i funkcji z hooka
  return { extraReportData, fontSize, setColorsAndTexts };
}

export default useExtraReportData;
