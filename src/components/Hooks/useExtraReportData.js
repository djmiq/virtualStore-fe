import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { API_URL } from "../../env";
import * as THREE from "three";

function useExtraReportData(setDataLoading, reportId, sceneData) {
  const [extraReportData, setExtraReportData] = useState(null);
  const [fontSize, setFontSize] = useState(0);
  const { shopId } = useParams();

  function setColorsAndTexts(sceneData, extraReportData, fontSize) {
    if (!sceneData || !extraReportData) {
      setDataLoading(false);
      return false;
    }
    const currentScene = sceneData.children[0].children;
    extraReportData.forEach((item) => {
      currentScene
        .filter((el) => el.uuid === item.uniqueId)
        .forEach((el) => {
          el.material.color = new THREE.Color(item.dataColor);
          el.material.emissive = new THREE.Color(item.dataColor);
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
      setDataLoading(false);
    });
  }

  // useEffect(() => {
  //   const body = {
  //     shopId: shopId,
  //     dataType: reportId || "0",
  //   };
  //   const headers = {
  //     "Content-Type": "application/json",
  //   };
  //   setDataLoading(true);
  //   setExtraReportData(null);

  //   // TO-DO: odkomentować gdy będzie potrzebne
  //   // axios
  //   //   .post(API_URL + "/VirtualStore/getData", JSON.stringify(body), {
  //   //     headers,
  //   //   })
  //   //   .then((response) => {
  //   //     if (response.status === 200) {
  //   //       setExtraReportData(response.data.items);
  //   //       setFontSize(response.data.fontSize);
  //   //       setColorsAndTexts(sceneData, extraReportData, fontSize);
  //   //     }
  //   //   });
  // }, [reportId]);

  return { extraReportData, fontSize, setColorsAndTexts };
}

export default useExtraReportData;
