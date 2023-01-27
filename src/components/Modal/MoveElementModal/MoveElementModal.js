import { useState } from 'react';
import './MoveElementModal.scss';

export const MoveElementModal = (props) => {
  const [startValue, setStartValue] = useState(props.activeMoveItemModal.item.position.x);
  console.log(props);
  const moveElement = (value, direction, item) => {
    if (direction === 'left') {
      item.translateX(-value)
    } else if (direction === 'right') {
      item.translateX(value)
    }

    if (!value) {
      props.activeMoveItemModal.item.position.x = startValue;
    }
  }
  return (
    <div className="move-element-container">
      <h5>Przesuń w {props.activeMoveItemModal.direction==='left'?'Lewo':'Prawo'}</h5>
      <input type='number' onChange={(event)=>{moveElement(event.target.value, props.activeMoveItemModal.direction, props.activeMoveItemModal.item)}} />
      <button onClick={()=>{props.setActiveMoveItemModal(null)}}>Zapisz!</button>
    </div>
  )
}