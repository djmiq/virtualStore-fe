import axios from "axios";
import { API_URL2 } from "../env";

export const centerMapToWalls = (
  walls,
  setCenterMap,
  setFloorDimensions,
  setCameraZoom
) => {
  let minX, maxX, minY, maxY;

  if (walls?.length > 0) {
    walls.forEach((item) => {
      minX = minX ? Math.min(minX, item.x) : item.x;
      maxX = maxX ? Math.max(maxX, item.x) : item.x;
      minY = minY ? Math.min(minY, item.y) : item.y;
      maxY = maxY ? Math.max(maxY, item.y) : item.y;
    });

    const pointX = (minX + maxX) / 2 / 100;
    const pointY = (minY + maxY) / 2 / 100;

    setCenterMap([pointX * -1, pointY]);

    const width = maxX - minX + 100;
    const height = maxY - minY + 100;
    setFloorDimensions([width / 100, height / 100]);

    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    const aspect = windowWidth / windowHeight;
    const widthAspect = width / height;

    const zoom = widthAspect > aspect ? width / 75 : height / 75;
    setCameraZoom(Number(zoom.toFixed(0)));
  } else {
    setCenterMap([0, 0]);
    setFloorDimensions([1000, 1000]);
    setCameraZoom(50);
  }
};

export const saveScale = async (
  scalePointA,
  scalePointB,
  scaleDeclareDistance,
  shopId,
  setMapLoading
) => {
  if (!(scalePointA && scalePointB && scaleDeclareDistance)) return;

  const distanceAtoB = Math.sqrt(
    Math.pow(scalePointA.x - scalePointB.x, 2) +
      Math.pow(scalePointA.z - scalePointB.z, 2)
  );

  const scale = Number(scaleDeclareDistance) / Number(distanceAtoB) / 100;

  const data = new FormData();
  data.append("Scale", scale);

  try {
    setMapLoading(true);
    await axios.post(`${API_URL2}/VirtualStore/Shop/${shopId}/pdfImage`, data, {
      responseType: "blob",
      headers: { accept: "text/plain" },
    });
    return scale;
  } catch (error) {
    console.error("Error saving scale:", error);
    throw error;
  } finally {
    setMapLoading(false);
  }
};
