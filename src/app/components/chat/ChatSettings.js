import { FaVolumeUp } from "react-icons/fa";

import NoPrefetchLink from "../NoPrefetchLink";
import { useSiteCustomization } from "../SiteCustomizationProvider";
import { alerts, cds } from "./useAlertSound";
import { getGeneralMarkdownTooltipProps } from "../tooltips/GeneralMarkdownTooltip";

export default function ChatSettings({resizeMode, setResizeMode, moveMode, setMoveMode, onResetSize, onResetAnchor, chatAlert, mentionAlert}) {
    const { getCustomizationValue, setCustomizationValue, setCustomizationValues } = useSiteCustomization();

    const resetChatSize = () => {
        setCustomizationValues({ chatWidth: 360, chatHeight: 500 });
        onResetSize();
    };

    const resetAnchor = () => {
        setCustomizationValues({ chatRight: 20, chatBottom: 20 });
        onResetAnchor();
    };

    return <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", overflowY: "auto", overflowX: "hidden" }}>
        <p style={{ margin: 0, padding: "0.5rem", textAlign: "center" }}>
            More settings and details can be found in <NoPrefetchLink className="text-link" href={"/site-customization"}>Site Customization</NoPrefetchLink>.
        </p>

        <label style={{ display: "flex", alignItems: "center", gap: "0.2rem", paddingLeft: "0.5rem" }}>
            <input type="checkbox"
                checked={getCustomizationValue("autoConnectGlobalChat")}
                onChange={e => setCustomizationValue("autoConnectGlobalChat", e.target.checked)}
            />
            <span>Automatically join Global Chat</span>
        </label>

        <label style={{ display: "flex", alignItems: "center", gap: "0.2rem", paddingLeft: "0.5rem" }}>
            <input type="checkbox"
                checked={getCustomizationValue("showPresenceNotifications")}
                onChange={e => setCustomizationValue("showPresenceNotifications", e.target.checked)}
            />
            <span>Show Presence Notifications</span>
        </label>

        <span>Alerts:</span>

        <div style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
            <span className="hover-text" {...getGeneralMarkdownTooltipProps("This alert plays whenever a message is sent to any of your chat rooms.")}>
                Chat:
            </span>
            <select value={chatAlert.sound} onChange={e => chatAlert.setSound(e.target.value)} style={{ fontSize: "0.8rem" }}>
                {Object.entries(alerts).map(([id, [label]]) =>
                    <option key={id} value={id}>{label}</option>
                )}
            </select>
            <button onClick={() => chatAlert.play(true)} style={{ fontSize: "0.8rem" }}>
                <FaVolumeUp />
            </button>
            <span className="hover-text" {...getGeneralMarkdownTooltipProps("Cooldown to prevent the sound from playing repeatedly.")}>
                CD:
            </span>
            <select value={chatAlert.cd} onChange={e => chatAlert.setCd(Number(e.target.value))} style={{ fontSize: "0.8rem" }}>
                {Object.entries(cds).map(([label, v]) =>
                    <option key={label} value={v}>{label}</option>
                )}
            </select>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
            <span className="hover-text" {...getGeneralMarkdownTooltipProps("This alert plays whenever you receive a mention.")}>
                Mention:
            </span>
            <select value={mentionAlert.sound} onChange={e => mentionAlert.setSound(e.target.value)} style={{ fontSize: "0.8rem" }}>
                {Object.entries(alerts).map(([id, [label]]) =>
                    <option key={id} value={id}>{label}</option>
                )}
            </select>
            <button onClick={() => mentionAlert.play(true)} style={{ fontSize: "0.8rem" }}>
                <FaVolumeUp />
            </button>
            <span className="hover-text" {...getGeneralMarkdownTooltipProps("Cooldown to prevent the sound from playing repeatedly.")}>
                CD:
            </span>
            <select value={mentionAlert.cd} onChange={e => mentionAlert.setCd(Number(e.target.value))} style={{ fontSize: "0.8rem" }}>
                {Object.entries(cds).map(([label, v]) =>
                    <option key={label} value={v}>{label}</option>
                )}
            </select>
        </div>

        <span>Manage Chat Window:</span>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <button onClick={() => { setResizeMode(value => !value); setMoveMode(false); }}>
                {resizeMode ? "Done Resizing" : "Resize Chat"}
            </button>

            <button onClick={resetChatSize}>
                Reset Size
            </button>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <button onClick={() => { setMoveMode(value => !value); setResizeMode(false); }}>
                {moveMode ? "Done Moving" : "Move Chat"}
            </button>

            <button onClick={resetAnchor}>
                Reset Position
            </button>
        </div>
    </div>
}
