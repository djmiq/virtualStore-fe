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

export function copyElementToLeft(element, props) {
  const {
    shopId,
    setObjectOnCanvas,
    allObjects,
    zoneId,
    copingQueue,
    setCopingQueue,
    step,
    setDataLoading,
  } = props;
  if (element) {
    const body = {
      shapeUidList: [element.uuid],
      distance: Number(element.geometry.parameters.width) * 100,
      step: step,
      direction: 3,
    };
    setDataLoading(true);
    axios
      .post(API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes/copy`, body)
      .then((response) => {
        if (!response.data.status.success) {
          setDataLoading(false);
          return;
        }
        addNewElementToCanvas(
          response.data.addedUidList,
          shopId,
          setObjectOnCanvas,
          allObjects,
          zoneId
        );

        if (copingQueue > 1) {
          const elementCopy = {
            uuid: response.data.addedUidList[0],
            geometry: {
              parameters: {
                width: Number(element.geometry.parameters.width),
              },
            },
          };
          copyElementToLeft(elementCopy, {
            shopId,
            setObjectOnCanvas,
            allObjects,
            zoneId,
            copingQueue: copingQueue - 1,
            setCopingQueue,
            step: step,
            setDataLoading: setDataLoading,
          });
        } else {
          setDataLoading(false);
        }
      });
  }
}

export function copyElementToRight(element, props) {
  const {
    shopId,
    setObjectOnCanvas,
    allObjects,
    zoneId,
    copingQueue,
    setCopingQueue,
    step,
    setDataLoading,
  } = props;
  if (element) {
    const body = {
      shapeUidList: [element.uuid],
      distance: Number(element.geometry.parameters.width) * 100,
      step: step,
      direction: 4,
    };
    setDataLoading(true);
    axios
      .post(API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes/copy`, body)
      .then((response) => {
        if (!response.data.status.success) {
          setDataLoading(false);
          return;
        }
        addNewElementToCanvas(
          response.data.addedUidList,
          shopId,
          setObjectOnCanvas,
          allObjects,
          zoneId
        );

        if (copingQueue > 1) {
          const elementCopy = {
            uuid: response.data.addedUidList[0],
            geometry: {
              parameters: {
                width: Number(element.geometry.parameters.width),
              },
            },
          };
          copyElementToRight(elementCopy, {
            shopId,
            setObjectOnCanvas,
            allObjects,
            zoneId,
            copingQueue: copingQueue - 1,
            setCopingQueue,
            step: step,
            setDataLoading: setDataLoading,
          });
        } else {
          setDataLoading(false);
        }
      });
  }
}
