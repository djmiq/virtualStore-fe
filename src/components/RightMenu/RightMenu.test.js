import React from "react";
import { render } from "@testing-library/react";
import { RightMenu } from "./RightMenu";

test("render component RightMenu  ", async () => {
  const { getByText } = render(<RightMenu />)
  expect(getByText('Własne zdjęcie tła:')).toBeInTheDocument()
})