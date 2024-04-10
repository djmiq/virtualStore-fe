import { useThree } from "@react-three/fiber";

export function DeleteObject(props) {
  const { arrayItemsToRemove, setArrayItemsToRemove } = props;
  const { scene } = useThree();

  arrayItemsToRemove.forEach((item) => {
    const object = scene.getObjectByProperty("uniqueId", item.uniqueId);
    if (object) {
      scene.remove(object);
    }
    scene.updateMatrixWorld(true);
  });

  setArrayItemsToRemove([]);
}
