import './ContextMenuItem.scss';

export const ContextMenuItem = (props) => {
  return (
    <div className={`context-menu-item ${props.disabled?'item-disabled':''}`}>
        {props.icon}
        <div>{props.name}</div>
      </div>
  )
}