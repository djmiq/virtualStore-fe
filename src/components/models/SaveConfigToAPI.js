import axios from "axios";
import { API_URL } from "../../env";
import { toast } from "react-toastify";

export function SaveConfigToAPI(props) {
  const { shopId, sceneData, setMapLoading } = props;

  let body = {
    shopId: shopId,
  };
  let items = [];
  const scene = sceneData;
  scene.children.forEach((child) => {
    if (child.type === "Group" && child.children.length > 0) {
      child.children.forEach((item) => {
        if (!isNaN(item.uuid)) {
          let rotationInDegrees = (item.rotation.y * 180) / Math.PI;
          // always positive
          rotationInDegrees =
            rotationInDegrees < 0 ? 360 + rotationInDegrees : rotationInDegrees;
          items.push({
            uniqueId: item.uuid,
            shapeId: item.userData.shapeId,
            objectName: item.shape,
            address: item.address,
            department: item.userData.department,
            color: item.userData.color,
            x: Math.round(Number(item.position.x * 100)),
            y: Math.round(Number(item.position.z * 100)) * -1,
            w: (item.geometry.parameters.width * 100).toFixed(0),
            h: (item.geometry.parameters.height * 100).toFixed(0),
            rotation: rotationInDegrees,
          });
        }
      });
    }
  });
  const headers = {
    "Content-Type": "application/json",
  };
  body.items = items;
  // console.log(JSON.stringify(body));
  setMapLoading(true);
  axios
    .post(API_URL + "/VirtualStore/postElements", JSON.stringify(body), {
      headers,
    })
    .then((response) => {
      setMapLoading(false);
      if (response.data.status.success) {
        toast("Zapisano pomyślnie", { type: "success" });
      } else {
        toast(response.data.status.message, { type: "error" });
      }
    });
}
