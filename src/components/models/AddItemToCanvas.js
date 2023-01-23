import { Object } from "../Objects/Object";

export const AddItemToCanvas = (props, sceneData) => {
    props.setObjectOnCanvas((prevState)=>[...prevState, <Object 
        key={props.key} 
        rX={props.rX}
        rY={props.rY} 
        rZ={props.rZ} 
        uniqueId={props.uniqueId} 
        shapeId={props.shapeId} 
        address={props.address} 
        department={props.department} 
        shape={props.shape} 
        color={props.color} 
        position={props.position} />
    ]);
    
    if (props.setActive) {
        console.log(sceneData);
        console.log('set active on', props.uniqueId);
    }
}