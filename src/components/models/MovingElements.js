export const MoveElement = (activeItem, direction, props) => {
  const {setActiveMoveItemModal} = props;
  setActiveMoveItemModal({item: activeItem, direction: direction})
}