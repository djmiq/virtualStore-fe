export const MoveElement = (activeItem, direction, value) => {
  activeItem.forEach((i) => {
    if (direction === "left") {
      i.translateX(-(value / 100));
    } else if (direction === "right") {
      i.translateX(value / 100);
    }
  });
};
