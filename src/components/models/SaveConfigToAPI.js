import axios from "axios";
import { API_URL, API_URL2 } from "../../env";
import { toast } from "react-toastify";

export function SaveConfigToAPI(props) {
  const { shopId, sceneData, setMapLoading } = props;

  let items = [];
  const scene = sceneData;
  scene.children.forEach((child) => {
    if (child.type === "Group" && child.children.length > 0) {
      child.children.forEach((item) => {
        if (!isNaN(item.uniqueId)) {
          let rotationInDegrees = (item.rotation.y * 180) / Math.PI;

          if (rotationInDegrees > 180) {
            rotationInDegrees = rotationInDegrees - 360;
          }

          console.log(rotationInDegrees.toFixed(0));

          items.push({
            shapeUid: item.uniqueId,
            x: (item.position.x * 100).toFixed(0),
            y: (item.position.z * 100).toFixed(0),
            z:
              (item.position.y * 100).toFixed(0) -
              (item.geometry.parameters.height * 100) / 2,
            width: item.geometry.parameters.width * 100,
            depth: item.geometry.parameters.depth * 100,
            height: item.geometry.parameters.height * 100,
            rotation: rotationInDegrees.toFixed(0),
          });
        }
      });
    }
  });
  let body = {
    shapes: items,
  };
  console.log(body);

  setMapLoading(true);
  axios
    .post(API_URL2 + `/VirtualStore/${shopId}/Shapes`, body)
    .then((response) => {
      console.log(response);
      setMapLoading(false);
      if (response.status === 200) {
        toast("Zapisano pomyślnie", { type: "success" });
      } else {
        toast(response.data.status.message, { type: "error" });
      }
    });
}
