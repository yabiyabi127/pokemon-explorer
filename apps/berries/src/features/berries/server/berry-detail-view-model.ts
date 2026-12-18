import { titleCase } from "@pokemon-explorer/domain";
import type { CustomBerryRecord } from "@pokemon-explorer/database";
import type { BerryDetail } from "@pokemon-explorer/pokeapi";
import type { BerryDetailViewModel } from "../types/berry-detail-view-model";

type OfficialBerryDetail = {
  berry: BerryDetail;
  effects: string[];
  itemSprite: string | null;
};

function isCustomBerry(
  result: CustomBerryRecord | OfficialBerryDetail,
): result is CustomBerryRecord {
  return "slug" in result;
}

function formatApiNumber(value: number | null | undefined, suffix = ""): string {
  return value == null ? "Not available" : `${value}${suffix}`;
}

/** Maps external/database records into the stable shape consumed by the detail UI. */
export function toBerryDetailViewModel(
  result: CustomBerryRecord | OfficialBerryDetail,
): BerryDetailViewModel {
  if (isCustomBerry(result)) {
    return {
      idLabel: "Custom entry",
      isCustom: true,
      displayName: titleCase(result.name),
      itemSpriteUrl: null,
      properties: [
        { label: "Firmness", value: titleCase(result.firmness) },
        { label: "Growth time", value: `${result.growthTime} hours` },
        { label: "Max harvest", value: String(result.maxHarvest) },
        { label: "Natural Gift power", value: String(result.naturalGiftPower) },
        { label: "Size", value: `${result.size} mm` },
        { label: "Smoothness", value: String(result.smoothness) },
      ],
      flavors: Object.entries(result.flavors).map(([flavor, potency]) => ({
        flavor,
        potency,
      })),
      effects: [result.effect],
    };
  }

  const berry = result.berry;
  return {
    idLabel: `Berry #${String(berry.id).padStart(3, "0")}`,
    isCustom: false,
    displayName: titleCase(berry.name),
    itemSpriteUrl: result.itemSprite,
    properties: [
      {
        label: "Firmness",
        value: berry.firmness ? titleCase(berry.firmness.name) : "Not available",
      },
      { label: "Growth time", value: formatApiNumber(berry.growth_time, " hours") },
      { label: "Max harvest", value: formatApiNumber(berry.max_harvest) },
      { label: "Natural Gift power", value: formatApiNumber(berry.natural_gift_power) },
      { label: "Size", value: formatApiNumber(berry.size, " mm") },
      { label: "Smoothness", value: formatApiNumber(berry.smoothness) },
    ],
    flavors: berry.flavors.map((entry) => ({
      flavor: entry.flavor.name,
      potency: entry.potency,
    })),
    effects: result.effects,
  };
}
