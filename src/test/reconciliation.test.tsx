import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Index from "@/pages/Index";

afterEach(cleanup);

it("shows the reconciled values on all nine tabs", { timeout: 45_000 }, () => {
  render(<Index />);

  expect(screen.getAllByText("18,19 млн").length).toBeGreaterThan(0);
  expect(screen.getAllByText("6,60 млн").length).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole("button", { name: "Молоко" }));
  expect(screen.getByText("45 467 109,05")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Мясо" }));
  expect(screen.getByText("348 629 786,62")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Прочее" }));
  expect(screen.getByText("33 506 794,33 ₽")).toBeInTheDocument();
  expect(screen.getByText("28 180 000,00 ₽")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Расчёт инвест" }));
  expect(screen.getByDisplayValue("210 000 000")).toBeInTheDocument();
  expect(screen.getByText("−139 016 393,44 ₽")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Безубыточность" }));
  expect(screen.getAllByText("37,37 ₽/кг").length).toBeGreaterThan(0);
  expect(screen.getAllByText("37,69 ₽/кг").length).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole("button", { name: "Помесячно" }));
  const december = screen.getByRole("row", { name: /^Дек / });
  expect(within(december).getAllByRole("cell")[1]).toHaveTextContent("40,20");
  expect(screen.getAllByText("18,19 млн").length).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole("button", { name: "Сравнение" }));
  expect(screen.getAllByText("214 164 784,91").length).toBeGreaterThan(0);
  expect(screen.getAllByText("18 191 951,03").length).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole("button", { name: "Логика" }));
  expect(screen.getByText(/Результат производства = результат молока.*субсидии.*общехозяйственные расходы/)).toBeInTheDocument();
});
