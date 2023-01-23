export const LeftMenuSubitem = (props) => {
  
  return (
    <div>
      <div style={{marginLeft: props.level*10, borderLeft: '2px solid white'}}>{props.level} - {props.name}</div>
    </div>
  )
}