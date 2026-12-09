import { useState } from "react";

import DropdownButton from "../components/objects/DropdownButton";
import HoldButton from "../components/objects/HoldButton";
import { getGeneralTooltipProps } from "../components/tooltips/GeneralTooltip";
import { uiColors } from "../lib/colors";

export default function SettingsTab({ idleSim }) {
    const [resetRevealed, setResetRevealed] = useState(false);

    return <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "0.5rem", alignItems: "center" }}>
            <div style={{ display: "flex", justifyContent: "end" }}>
                <span
                    className="hover-text" style={{ textAlign: "end" }}
                    {...getGeneralTooltipProps("If enabled, agents who hit 0 HP die instead of being incapacitated for 24 hours. This includes agents that are currently incapacitated.")}
                >
                    Permadeath
                </span>
            </div>

            <DropdownButton
                value={idleSim.getSetting("permadeath") ? "true" : "false"}
                setValue={x => idleSim.setSetting("permadeath", x === "true")}
                options={{ false: "Disabled", true: "Enabled" }}
            />
        </div>

        <div style={{ height: "2rem" }} />
        {resetRevealed ?
            <div className="panel-container" style={{ alignItems: "center", width: "300px", borderColor: uiColors.red }}>
                <span style={{ fontSize: "1.2rem" }}>Reset Game Progress</span>
                <button onClick={idleSim.resetGame}>Reset</button>
            </div> :
            <HoldButton onConfirm={() => setResetRevealed(true)} duration={2500} style={{ borderColor: uiColors.red }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "300px" }}>
                    <span>Reset Game Progress</span>
                    <span className="sub-text">Hold to reveal</span>
                </div>
            </HoldButton>
        }
    </div>;
}
