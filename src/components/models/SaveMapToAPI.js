import axios from "axios";
import { toast } from "react-toastify";
import { API_URL } from "../../env";

export const SaveMapToAPI = (objects, shopId, scaleBackground, props) => {
  function blobToBase64(blob) {
    axios.get(blob, { responseType: "blob" }).then((response) => {
      const reader = new FileReader();
      reader.onloadend = function () {
        const body = {
          shopId: shopId,
          image: reader.result,
          scale: scaleBackground,
        };

        axios
          .post(API_URL + "/VirtualStore/postBackground", body)
          .then((response) => {
            if (response.data.status.success) {
              toast("Poprawnie zapisano tło", { type: "success" });
            } else {
              toast(response.data.status.message, { type: "error" });
            }
          });
      };
      reader.readAsDataURL(response.data);
    });
  }

  objects.forEach((obj) => {
    if (obj.type === "Mesh") {
      if (obj.children.length !== 2) {
        const blobImg = obj.children[0].material.map.source.data.currentSrc;
        blobToBase64(blobImg);
      }
    }
  });
};
