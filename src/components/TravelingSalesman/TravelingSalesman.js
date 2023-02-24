import { GetAllItems } from "../models/GetAllItems";
import salesman from "salesman.js";
import { Circle, Text } from "@react-three/drei";
import { useRef } from "react";

export const TravelingSalesman = (props) => {
  const { sceneData, itemUUID, startPos } = props;
  const allItems = GetAllItems(sceneData);
  const countCalc = useRef();
  countCalc.current = 0;
  let items = [];
  let itemsLine = [];
  let indexMesh = [];
  let itemsId = [];
  let orderedPoints;
  let CircleList = [];
  if (itemUUID && itemUUID.length > 0) {
    itemUUID.map((id) => {
      if (allItems && allItems.length > 0) {
        const index = allItems.map((mesh) => mesh.uuid).indexOf(id);
        itemsId.push(index);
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
    const solution = salesman.solve(items, 0.999995, (event) => {
      countCalc.current++;
      orderedPoints = event.map((i) => {
        return itemsLine[i];
      });
    });
    solution.map((item, key) => {
      if (indexMesh[item] !== undefined) {
        console.log(
          JSON.stringify({
            uuid: indexMesh[item].uuid,
            x: indexMesh[item].position.x,
            y: indexMesh[item].position.z,
            x1: indexMesh[item].x1,
            x2: indexMesh[item].x2,
            y1: indexMesh[item].y1,
            y2: indexMesh[item].y2,
          })
        );
      }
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
