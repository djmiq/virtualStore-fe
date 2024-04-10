import axios from "axios";
import { useParams } from "react-router-dom";
import salesman from "salesman.js";
import { API_URL } from "../../env";
import { useEffect, useState } from "react";

export const TravelingSalesman2 = (props) => {
  let itemsSM = [];
  const [items, setItems] = useState([]);
  const { shopId, pathId, id } = useParams();

  const body = {
    shopId: shopId,
    pathId: pathId,
    id: id,
  };

  if (items && items.length === 0) {
    axios
      .post(API_URL + "/VirtualStoreSalesMan/getPath", body)
      .then((response) => {
        setItems(response.data.respRows);
      });
  }

  if (items && items.length > 0) {
    itemsSM.push(new salesman.Point(items[0].x, items[0].y));

    items.map((item, key) => {
      if (key > 0) {
        itemsSM.push(new salesman.Point(item.x, item.y));
      }
    });

    const solution = salesman.solve(items, 0.9999995);

    const resolve = solution.map((item, key) => {
      return { uuid: items[item].uuid, x: items[item].x, y: items[item].y };
    });

    if (resolve.length > 0) {
      const body = {
        shopId: shopId,
        pathId: pathId,
        id: id,
        respRows: resolve,
      };
      axios
        .post(API_URL + "/VirtualStoreSalesMan/postPath", body)
        .then((response) => {
          if (response.status === 200) {
            window.close();
          }
        });
    }

    return JSON.stringify(resolve);
  } else {
    return null;
  }
};
