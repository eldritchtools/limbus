"use client";

import { isTouchDevice } from "@eldritchtools/shared-components";

import TooltipTemplate from "./TooltipTemplate";
import { useData } from "../DataProvider";
import PassiveCard from "../skill/PassiveCard";

const TOOLTIP_ID = "synergy-tooltip";

function SynergyTooltipContent({ id }) {
    const [synergiesData, synergiesLoading] = useData("synergies");

    if (synergiesLoading) return null;

    const synData = synergiesData.synergies[id];

    if (!synData) return <div style={{ padding: "0.5rem" }}>Cannot find synergy</div>;

    return <div>
        <PassiveCard passive={synData} noBorder={true} />
    </div>
}

export default function SynergyTooltip() {
    return <TooltipTemplate id={TOOLTIP_ID}
        contentFunc={content => <SynergyTooltipContent id={content} />}
        clickable={isTouchDevice()}
    />
}

export function getSynergyTooltipProps(id) {
    return {
        "data-tooltip-id": TOOLTIP_ID,
        "data-tooltip-content": `${id}`,
    }
}