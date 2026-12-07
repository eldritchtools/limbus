import { useBreakpoint } from "@eldritchtools/shared-components";

import { formatNumber } from "./util";
import Icon from "../components/icons/Icon";
import KeywordIcon from "../components/icons/KeywordIcon";
import { ColoredResistance } from "../lib/colors";
import { affinities } from "../lib/constants";

export function StatTable({ data }) {
    const { isMobile } = useBreakpoint();
    const width = isMobile ? 24 : 32;

    return <div style={{ display: "grid", gridTemplateColumns: "repeat(8, auto)", gap: "0.2rem", alignItems: "center", justifyItems: "center" }}>
        <div />
        {affinities.map(x => <KeywordIcon key={x} id={x} size={width} />)}
        {data.offense && <>
            <Icon path={"offense level"} size={width} />
            {data.offense.map((x, i) =>
                <span key={`off-${i}`} style={{ color: x === 0 ? "var(--disabled-text-color)" : undefined }}>{formatNumber(x)}</span>
            )}
        </>}
        {data.defense && <>
            <Icon path={"defense level"} size={width} />
            {data.defense.map((x, i) =>
                <ColoredResistance key={`def-${i}`} resist={Number(x.toFixed(2))} />
            )}
        </>}
    </div>
}