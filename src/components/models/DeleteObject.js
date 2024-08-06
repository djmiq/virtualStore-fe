import axios from "axios";
import { API_URL2 } from "../../env";
import { toast } from "react-toastify";

export function deleteObject(element, props) {
  const { shopId, objectOnCanvas, setObjectOnCanvas, setSelected, zoneId } =
    props;

  let items = [];
  element.forEach((item) => {
    items.push(item.uniqueId);
  });

  let body = {
    shapeUidList: items,
  };

  axios
    .delete(API_URL2 + `/VirtualStore/${shopId}/${zoneId}/Shapes`, {
      data: body,
    })
    .then((response) => {
      if (response.status === 200) {
        let copyArray = objectOnCanvas;
        element.forEach((el) => {
          copyArray = _.remove(copyArray, (i) => {
            return i.props.uniqueId !== el.uniqueId;
          });
        });
        setObjectOnCanvas(copyArray);
        setSelected([]);
        toast("OK", { type: "success" });
      }
    });
}
