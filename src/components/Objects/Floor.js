export default function Floor(props) {
  return (
    <mesh
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      position={[props.centerMap[0], 0.125, props.centerMap[1]]}
      uuid="floor"
    >
      <boxBufferGeometry
        attach="geometry"
        args={[
          props.floorDimensions[0] + 1 || 0,
          (props.floorDimensions[1] + 1 || 0) * -1,
          0.25,
        ]}
      />

      <meshMatcapMaterial attach="material" color="#fff" />
    </mesh>
  );
}
