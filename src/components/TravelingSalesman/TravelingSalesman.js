import { GetAllItems } from "../models/GetAllItems";
import { Circle, Line, Text } from "@react-three/drei";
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
  let startPoint = [0, 0];

  if (itemUUID && itemUUID.length > 0) {
    itemUUID.map((id) => {
      if (allItems && allItems.length > 0) {
        const index = allItems.map((mesh) => mesh.uuid).indexOf(id.uuid);
        if (index !== -1) {
          itemsId.push(index);
        }

        if (id.uuid === 0) {
          startPoint = [id.x / 100, id.y / 100];
          itemsId.push(0);
        }
      }
    });
  }

  if (allItems && allItems.length > 0) {
    items.push(new salesman.Point(startPoint[0], startPoint[1]));
    itemsLine.push({ x: startPoint[0], y: 2, z: startPoint[1] });
    for (let i = 0; i < itemsId.length; i++) {
      items.push(
        new salesman.Point(
          allItems[itemsId[i]].position.x,
          allItems[itemsId[i]].position.z
        )
      );
      itemsLine.push({
        x: allItems[itemsId[i]].position.x,
        y: allItems[itemsId[i]].geometry.parameters.height + 0.02,
        z: allItems[itemsId[i]].position.z,
      });
      indexMesh.push(allItems[itemsId[i]]);
    }

    if (salesmanArray.length <= 1) {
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
  return (
    <>
      {CircleList}

      <Line points={orderedPoints} color="black" lineWidth={1} dashed={true} />
    </>
  );
};
