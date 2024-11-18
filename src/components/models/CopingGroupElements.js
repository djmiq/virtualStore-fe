import axios from "axios";
import { API_URL2 } from "../../env";
import { AddItemToCanvas } from "./AddItemToCanvas";

export function addNewElementToCanvas(
  arrayElement,
  shopId,
  setObjectOnCanvas,
  allObjects,
  zoneId
) {
  arrayElement.forEach((element) => {
    const body = {
      shapeUidList: [element],
    };
    axios
      .post(
        API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes/uid-filter`,
        body
      )
      .then((response) => {
        const data = response.data;
        const reversedData = data.map((item) => {
          item.x = item.x * -1;
          return item;
        });

        if (response.status === 200) {
          if (data.length > 0) {
            reversedData.forEach((item, key) => {
              AddItemToCanvas({
                setObjectOnCanvas,
                key: item.shapeUid,
                shapeUid: item.shapeUid,
                shapeId: item.shapeId,
                address: item.address,
                department: item.department,
                shape: item.objectName,
                position: [item.x / 100, item.z / 100, item.y / 100],
                allObjects: allObjects,
                rotation: item.rotation,
              });
            });
          }
        }
      });
  });
}

export function CopingGroupElements(elements, props) {
  if (elements && elements.length > 0) {
    const { shopId, setObjectOnCanvas, allObjects, zoneId, setDataLoading } =
      props;
    /*
    Directions Copying:
    Top = 1,
    Bottom = 2,
    Left = 3,
    Right = 4
    */
    const body = {
      shapeUidList: [],
      distance: 400,
      direction: 2,
    };
    setDataLoading(true);

    elements.forEach((element) => {
      body.shapeUidList.push(element.uuid);
    });

    axios
      .post(API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes/copy`, body)
      .then((response) => {
        if (!response.data.status.success) {
          setDataLoading(false);
          return;
        }
        if (response.status === 200) {
          addNewElementToCanvas(
            response.data.addedUidList,
            shopId,
            setObjectOnCanvas,
            allObjects,
            zoneId
          );
          setDataLoading(false);
        }
      });
  }
}
