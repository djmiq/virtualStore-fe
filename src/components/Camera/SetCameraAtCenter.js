import { useThree } from "@react-three/fiber";

export default function SetCameraAtCenter() {
  const { camera } = useThree();

  // move camera to 133,4,2
  // camera.lookAt(133, 4, 2);
  // camera.position.set(133, 4, 100);
  // camera.rotation.set(0, 0, 0);
  // camera.updateProjectionMatrix();

  // console.log(camera);

  // document.addEventListener("keydown", (event) => {
  //   if (event.key === "Enter") {
  //     console.log("enter");
  //     console.log(camera);
  //   }
  // });
}
