import axios from "axios";
import { API_URL } from "../../env";

export const SaveMapToAPI = (objects, shopId) => {
  function blobToBase64(blob) {
    axios.get(blob, { responseType: "blob" }).then((response) => {
      const reader = new FileReader();
      reader.onloadend = function () {
        const body = {
          shopId: shopId,
          image: reader.result,
          scale: 1,
        };
        axios
          .post(API_URL + "/VirtualStore/postBackground", body)
          .then((response) => console.log(response));
      };
      reader.readAsDataURL(response.data);
    });
  }

  objects.forEach((obj) => {
    if (obj.type === "Mesh") {
      const blobImg = obj.material.map.source.data.currentSrc;
      blobToBase64(blobImg);
    }
  });
};
