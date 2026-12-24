import { describe, it, expect } from "vitest";
import { calculate, useModel } from "@/store/model";

describe("milk model defaults", () => {
  it("uses the confirmed August volume and price with fat premium", () => {
    const calculations = calculate(useModel.getState());
    const august = calculations.monthly[7];

    expect(august.volume).toBeCloseTo(3_131_856, 6);
    expect(august.fat).toBe(3.765);
    expect(august.fat_premium).toBeCloseTo(0.33, 10);
    expect(august.effective_price).toBeCloseTo(35.33, 10);
    expect(calculations.total_volume_kg).toBeCloseTo(36_352_554.157, 3);
    expect(calculations.revenue_milk_total).toBeCloseTo(1_376_788_523.66, 2);
    expect(calculations.cost_milk_total).toBeCloseTo(1_331_321_414.61, 2);
    expect(calculations.revenue_milk_total - calculations.cost_milk_total).toBeCloseTo(
      45_467_109.05,
      2,
    );
  });

  it("uses the confirmed September through December milk inputs", () => {
    const calculations = calculate(useModel.getState());
    const september = calculations.monthly[8];
    const october = calculations.monthly[9];
    const [november, december] = calculations.monthly.slice(10, 12);

    expect(september.daily).toBeCloseTo(96_935, 6);
    expect(september.volume).toBeCloseTo(2_908_050, 2);
    expect(september.price).toBeCloseTo(35.38, 8);
    expect(september.effective_price).toBeCloseTo(35.38, 8);
    expect(october.daily).toBeCloseTo(2_953_000 / 31, 6);
    expect(october.volume).toBeCloseTo(2_953_000, 2);
    expect(october.price).toBeCloseTo(36, 10);
    expect(october.fat).toBeCloseTo(3.8, 8);
    expect(october.fat_premium).toBeCloseTo(2.3757551168, 10);
    expect(october.effective_price).toBeCloseTo(38.3757551168, 10);
    expect(october.revenue_milk).toBeCloseTo(113_323_604.86, 2);
    expect(calculations.total_volume_kg).toBeCloseTo(36_352_554.157, 3);

    expect(november.price).toBe(36);
    expect(november.fat).toBe(3.9);
    expect(november.fat_premium).toBeCloseTo(3.24, 8);
    expect(november.effective_price).toBeCloseTo(39.24, 8);
    expect(november.daily).toBeCloseTo(99_546.20, 6);
    expect(november.volume).toBeCloseTo(2_986_386, 2);
    expect(november.revenue_milk).toBeCloseTo(117_185_786.64, 2);
    expect(december.daily).toBeCloseTo(106_000, 6);
    expect(december.volume).toBeCloseTo(3_286_000, 2);
    expect(december.price).toBe(38);
    expect(december.effective_price).toBeCloseTo(40.20, 8);
    expect(december.fat).toBe(4);
    expect(december.fat_premium).toBeCloseTo((4 - 3.6) * 5.5, 8);
  });

  it.each([
    ["with the approved assumptions", {}],
    ["with no milk sales", { daily_volume_m: Array(12).fill(0) }],
  ] as const)("reconciles annual and monthly results %s", (_, overrides) => {
    const state = { ...useModel.getState(), ...overrides };
    const result = calculate(state);
    const totalIncome = result.revenue_milk_total + result.revenue_meat_total + state.subsidies_2026_total + result.other_revenue_total;
    const totalCosts = result.cost_milk_total + result.cost_meat_total + result.total_other_costs_money;
    const sumMonths = result.monthly.reduce((sum, month) => sum + month.result, 0);

    expect(result.result_milk).toBeCloseTo(result.revenue_milk_total - result.cost_milk_total, 2);
    expect(result.result_production).toBeCloseTo(totalIncome - totalCosts, 2);
    expect(sumMonths).toBeCloseTo(result.result_production, 2);
    expect(result.result_after_invest).toBeCloseTo(sumMonths - result.total_investments, 2);
    expect(result.factors.reduce((sum, factor) => sum + factor.value, 0)).toBeCloseTo(sumMonths, 2);
  });

  it("calculates the comparison base from 2025 sales revenue and cost", () => {
    const state = useModel.getState();
    const result = calculate(state);
    expect(state.fact_2025.revenue_milk_total).toBe(1_582_849_616.30);
    expect(state.fact_2025.cost_milk_total).toBe(1_370_725_180.73);
    expect(result.fact_2025_revenue_meat_total).toBeCloseTo(241_303_517.47, 2);
    expect(result.fact_2025_result_production).toBeCloseTo(214_164_784.91, 2);
    expect(result.factors[0].value).toBe(result.fact_2025_result_production);
  });
});
