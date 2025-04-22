import axios from "axios";
import { API_URL2 } from "../../env";
import { toast } from "react-toastify";

export function SaveConfigToAPI(props) {
  const {
    shopId,
    sceneData,
    setMapLoading,
    zoneId,
    notification,
    shopIdQ,
    zoneIdQ,
  } = props;

  let items = [];
  const scene = sceneData;
  scene.children.forEach((child) => {
    if (child.type === "Group" && child.children.length > 0) {
      child.children.forEach((item) => {
        if (!isNaN(item.uniqueId)) {
          let rotationInDegrees = 0;
          // Konwersja rotacji wokół osi Y z radianów na stopnie
          rotationInDegrees = (item.rotation.y * 180) / Math.PI;

          if (Math.abs(item.rotation.x) === Math.PI) {
            rotationInDegrees = 180 - rotationInDegrees;
          }

          items.push({
            shapeUid: item.uniqueId,
            x: Number((item.position.x * 100).toFixed(0) * -1),
            y: Number((item.position.z * 100).toFixed(0)),
            z: Number((item.position.y * 100).toFixed(0)),
            width: Number(item.geometry.parameters.width).toFixed(0) * 100,
            depth: Number(item.geometry.parameters.depth).toFixed(0) * 100,
            height: Number(item.geometry.parameters.height).toFixed(0) * 100,
            rotation: Number(rotationInDegrees.toFixed(0)),
          });
        }
      });
    }
  });

  if (items && items.length > 0) {
    let body = {
      shapes: items,
    };
    if (notification) {
      setMapLoading(true);
    }
    axios
      .post(
        API_URL2 +
          `/VirtualStore/${shopId || shopIdQ}/${zoneId || zoneIdQ}/Shapes`,
        body
      )
      .then((response) => {
        if (notification) {
          setMapLoading(false);
          if (response?.data?.status?.success) {
            toast("Zapisano pomyślnie", { type: "success" });
          } else {
            toast(response?.data?.status?.message, { type: "error" });
          }
        }
      });
  }
}
