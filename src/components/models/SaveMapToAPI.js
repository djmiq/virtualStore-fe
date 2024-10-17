import axios from "axios";

export const SaveMapToAPI = (objects, shopId, scaleBackground, props) => {
  function blobToBase64(blob) {
    axios.get(blob, { responseType: "blob" }).then((response) => {
      const reader = new FileReader();
      reader.onloadend = function () {
        // TO DO
      };
      reader.readAsDataURL(response.data);
    });
  }

  objects.forEach((obj) => {
    if (obj.type === "Group") {
      const children = obj.children;
      children.forEach((child) => {
        if (child.type === "Mesh") {
          if (child.uuid === "background-img-own") {
            // const blobImg =
            //   child.children[0].material.map.source.data.currentSrc;
            // blobToBase64(blobImg);
          }
        }
      });
    }
  });
};
