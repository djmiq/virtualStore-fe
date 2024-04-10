import { Sphere } from "@react-three/drei";

export default function POK({ position }: props) {
  return (
    <mesh position={[Number(position[0]), 1, Number(position[1])]}>
      <Sphere args={[0.5, 16, 16]}>
        <meshStandardMaterial color="blue" />
      </Sphere>
    </mesh>
  );
}
