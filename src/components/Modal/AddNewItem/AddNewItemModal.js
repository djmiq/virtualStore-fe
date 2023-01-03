import './AddNewItemModal.scss';
import { Object } from '../../Objects/Object';

export const AddNewItemModal = (props) => {

    const {orbitRef} = props;

    const addObjectToCanvasHandler = (shape) => {
        console.log(orbitRef.current.target);
        props.setObjectOnCanvas((prevState)=>[...prevState, <Object shape={shape} position={orbitRef.current.target} />])
        props.setAddItemModalOpen(false);
    }

    return (
        <div className="add-new-item-modal-container">
            <div className='item' onClick={()=>addObjectToCanvasHandler("regal_133x78")}>Regał 133x78cm</div>
            <div className='item' onClick={()=>addObjectToCanvasHandler("regal_133x48")}>Regał 133x48cm</div>
            <div className='item' onClick={()=>addObjectToCanvasHandler("regal_133x38")}>Regał 133x38cm</div>
            <div className='item' onClick={()=>addObjectToCanvasHandler("regal_80x38")}>Regał 80x38cm</div>
            <div className='item' onClick={()=>addObjectToCanvasHandler("regal_67x48")}>Regał 67x48cm</div>
            <div className='item' onClick={()=>addObjectToCanvasHandler("regal_100x28")}>Regał 100x28cm</div>
            <div className='item' onClick={()=>addObjectToCanvasHandler("regal_80x28")}>Regał 80x28cm</div>
        </div>
    )
}