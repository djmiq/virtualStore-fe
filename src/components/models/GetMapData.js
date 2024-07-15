import React from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { API_URL } from "../../env";

export const getMapData = (setBackgroundImage, setScaleBackground, shopId) => {
  const body = {
    mapAlso: true,
    shopId: shopId,
  };
  let headers = {
    "Content-Type": "application/json",
  };
  // axios
  //   .post(API_URL + "/VirtualStore/map", JSON.stringify(body), { headers })
  //   .then((response) => {
  //     if (response.data.status.success) {
  //       setBackgroundImage(response.data.image);
  //       setScaleBackground(response.data.scale);
  //     } else {
  //       toast(response.data.status.message, { type: "error" });
  //     }
  //   });
};
