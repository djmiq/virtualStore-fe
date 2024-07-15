import { Sphere, Text } from "@react-three/drei";

export default function POK({ position, text, color }: props) {
  return (
    <mesh position={[Number(position[0]), 0.5, Number(position[1])]}>
      <Sphere args={[0.5, 16, 16]}>
        {/* Add text object */}
        <Text
          position={[0, 0.5, 0]} // Umieszczenie napisu powyżej płaszczyzny kółka
          fontSize={0.5} // Rozmiar napisu
          color={"white"} // Kolor napisu
          anchorX="center" // Wyrównanie tekstu do środka
          anchorY="middle" // Wyrównanie tekstu do środka
          rotation={[-Math.PI / 2, 0, Math.PI]}
        >
          {text}
        </Text>
        <meshStandardMaterial color={color} />
      </Sphere>
    </mesh>
  );
}
