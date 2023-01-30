import { useState } from 'react';
import './MoveElementModal.scss';

export const MoveElementModal = (props) => {
  const moveElement = (value, direction, item) => {
    item.forEach((i)=>{
      if (direction === 'left') {
        i.translateX(-value)
      } else if (direction === 'right') {
        i.translateX(value)
      }
    })
  }
  return (
    <div className="move-element-container">
      <h5>Przesuń w {props.activeMoveItemModal.direction==='left'?'Lewo':'Prawo'}</h5>
      <input type='number' onChange={(event)=>{moveElement(event.target.value, props.activeMoveItemModal.direction, props.activeMoveItemModal.item)}} />
      <button onClick={()=>{props.setActiveMoveItemModal(null)}}>Zapisz!</button>
    </div>
  )
}