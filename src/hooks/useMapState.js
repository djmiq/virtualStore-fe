import { useState } from "react";

export const useMapState = () => {
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [backgroundWidth, setBackgroundWidth] = useState(500);
  const [backgroundHeight, setBackgroundHeight] = useState(500);
  const [scaleBackground, setScaleBackground] = useState(1);
  const [mapDataLoaded, setMapDataLoaded] = useState(false);
  const [mapLoading, setMapLoading] = useState(false);
  const [centerMap, setCenterMap] = useState([0, 0]);
  const [floorDimensions, setFloorDimensions] = useState([1000, 1000]);

  return {
    backgroundImage,
    setBackgroundImage,
    backgroundWidth,
    setBackgroundWidth,
    backgroundHeight,
    setBackgroundHeight,
    scaleBackground,
    setScaleBackground,
    mapDataLoaded,
    setMapDataLoaded,
    mapLoading,
    setMapLoading,
    centerMap,
    setCenterMap,
    floorDimensions,
    setFloorDimensions,
  };
};
