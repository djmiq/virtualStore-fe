import { useRef } from "react";
import * as THREE from "three";

export const Object = (props) => {
    const boxRef = useRef();

    const {wireframeMode} = props;

    const allObjects = {
        regal_133x78: new THREE.BoxGeometry(1.33, 1.8, 0.78),
        regal_133x48: new THREE.BoxGeometry(1.33, 1.8, 0.48),
        regal_133x38: new THREE.BoxGeometry(1.33, 1.8, 0.38),
        regal_80x38: new THREE.BoxGeometry(0.8, 1.8, 0.38),
        regal_45x38: new THREE.BoxGeometry(0.45, 1.8, 0.38),
        regal_67x48: new THREE.BoxGeometry(0.67, 1.8, 0.48),
        regal_100x28: new THREE.BoxGeometry(1, 1.8, 0.28),
        regal_80x28: new THREE.BoxGeometry(0.8, 1.8, 0.28),
    }

    console.log(boxRef.current);

    return (
        <>
            <mesh {...props} ref={boxRef} >
                <primitive object={allObjects[props.shape]} attach={"geometry"} />
                <meshToonMaterial wireframeGeometry={true} color='purple' />
            </mesh>
        </>
    )
}