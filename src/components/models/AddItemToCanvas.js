import { Object } from "../Objects/Object";

export const AddItemToCanvas = (props) => {
    props.setObjectOnCanvas((prevState)=>[...prevState, <Object 
        key={props.key} 
        rotation={props.rotation} 
        uniqueId={props.uniqueId} 
        shapeId={props.shapeId} 
        address={props.address} 
        department={props.department} 
        shape={props.shape} 
        color={props.color} 
        position={props.position} />
    ])
}