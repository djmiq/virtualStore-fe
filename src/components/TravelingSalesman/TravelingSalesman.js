import { GetAllItems } from "../models/GetAllItems";
import { Circle, Text } from "@react-three/drei";
import { useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../../env";
import { useEffect, useState } from "react";
import salesman from "salesman.js";

// OLD VERSION
export const TravelingSalesman = (props) => {
  const { sceneData, salesmanArray, setSalesmanArray } = props;
  const allItems = GetAllItems(sceneData);
  const countCalc = useRef();
  const [itemUUID, setItemUUID] = useState([]);
  let { salesmanPathId, salesmanId, shopId } = useParams();
  let startPos = [0, 0];

  useEffect(() => {
    const body = {
      shopId: shopId,
      pathId: salesmanPathId,
      id: salesmanId,
    };
    axios.post(`${API_URL}/VirtualStoreSalesMan/getPath`, body).then((res) => {
      if (res.data.status.success) {
        setItemUUID(res.data.respRows);
      }
    });
  }, []);

  countCalc.current = 0;
  let items = [];
  let itemsLine = [];
  let indexMesh = [];
  let itemsId = [];
  let orderedPoints = [];
  let CircleList = [];
  let solution = salesmanArray;

  if (itemUUID && itemUUID.length > 0) {
    itemUUID.map((id) => {
      if (allItems && allItems.length > 0) {
        const index = allItems.map((mesh) => mesh.uuid).indexOf(id.uuid);
        if (index !== -1) {
          itemsId.push(index);
        }
      }
    });
  }
  if (allItems && allItems.length > 0) {
    items.push(new salesman.Point(startPos[0], startPos[1]));
    itemsLine.push([startPos[0], 2, startPos[1]]);
    for (let i = 0; i < itemsId.length; i++) {
      items.push(
        new salesman.Point(
          allItems[itemsId[i]].position.x,
          allItems[itemsId[i]].position.z
        )
      );
      itemsLine.push([
        allItems[itemsId[i]].position.x,
        allItems[itemsId[i]].geometry.parameters.height + 0.02,
        allItems[itemsId[i]].position.z,
      ]);
      indexMesh.push(allItems[itemsId[i]]);
    }

    if (solution.length === 0) {
      solution = salesman.solve(items, 0.9999995);
      setSalesmanArray(solution);
    }

    solution = solution.map((item, key) => {
      return orderedPoints.push([items[item].x, 2, items[item].y]);
    });

    orderedPoints.forEach((item, key) => {
      CircleList.push(
        <mesh position={item} key={key}>
          <Circle
            material-color={key === 0 ? "red" : "green"}
            args={[0.5, 15]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
          <Text
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.75}
            color="white"
            textAlign="center"
            anchorX="center"
            anchorY="middle"
          >
            {key}
          </Text>
        </mesh>
      );
    });
  }
  return <>{CircleList}</>;
};
