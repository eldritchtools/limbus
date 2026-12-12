import { evaluateConditional, getExplanation } from "./conditionals";

export const defaultSettings = {
    teamSize: 3,
    egoDraft: true,
    rounds: 12,
    draftOrder: "cycle",
    pointsPerDraft: 6,
    numStatus: [1, 4],
    secondaryStatusChance: 25,
    hp: [1, 100],
    speed: [1, 10],
    sp: [0, 45],
    spBias: 0,
    teamBonuses: true,
    blacklisting: true,
    scoring: "rank"
};

export function modeConvert(mode) {
    switch (mode) {
        case "battle_royale": return "battleRoyale";
        default: return mode;
    }
}


export function phaseConvert(phase) {
    switch (phase) {
        case "draft_complete": return "draftComplete";
        case "round_select": return "roundSelect";
        case "round_reveal": return "roundReveal";
        default: return phase;
    }
}

export function settingsToServer(key) {
    switch (key) {
        case "teamSize": return "team_size";
        case "egoDraft": return "ego_draft";
        case "draftOrder": return "draft_order";
        case "numStatus": return "num_status";
        case "secondaryStatusChance": return "secondary_status_chance";
        case "pointsPerDraft": return "points_per_draft";
        case "spBias": return "sp_bias";
        case "teamBonuses": return "team_bonuses";
        default: return key;
    }
}

export function settingsToClient(key) {
    switch (key) {
        case "team_size": return "teamSize";
        case "ego_draft": return "egoDraft";
        case "draft_order": return "draftOrder";
        case "num_status": return "numStatus";
        case "secondary_status_chance": return "secondaryStatusChance";
        case "points_per_draft": return "pointsPerDraft";
        case "sp_bias": return "spBias";
        case "team_bonuses": return "teamBonuses";
        default: return key;
    }
}

export function calculateSkillRange(clashingData, skill, round, statusData, { withExplanation = false, withResult = true, team = [] } = {}) {
    const uniqueStatuses = Object.fromEntries(statusData.map(({ id, values }) => [id, values[round?.unique_statuses_tier ?? 0]]));
    const modifiers = (skill.conditionals ?? []).map(x => evaluateConditional(x, round.self, round.target, uniqueStatuses, { team }));

    const base = skill.base + modifierSum(modifiers, "base");
    const coin = skill.coin + modifierSum(modifiers, "coin");
    const clash = modifierSum(modifiers, "clash");
    const levelCorrection = Math.trunc((skill.levelCorrection + modifierSum(modifiers, "offense-level")) / 3);

    const min = base + clash + levelCorrection;
    const max = min + coin * skill.coins;

    const result = { min: Math.max(Math.min(min, max), 0), max: Math.max(min, max), base: min, coin: coin };
    if (withExplanation) result.modifiers = modifiers.map((x, i) => [...x, getExplanation(clashingData, x, skill.conditionals[i], withResult, { team })])

    return result;
}

function modifierSum(modifiers, target) {
    return modifiers
        .filter(([modifierTarget]) => modifierTarget === target)
        .reduce((sum, [, value]) => sum + value, 0);
}

export const alerts = {
    "none": ["None", 0],
    "turn_start": ["Turn Start", 0.25],
    "coin": ["Coin", 0.4],
    "mouse_over_1": ["Mouse Over 1", 0.5],
    "mouse_over_2": ["Mouse Over 2", 0.5],
    "danteh": ["Danteh", 1],
    "ding": ["Ding", 1],
    "don_alert": ["GWANLIJA NARI", 0.25],
    "gwanlija-nari-short": ["GWANLIJA NARI (short)", 0.25],
    "wh_alert": ["HE HE HA HA", 0.35],
    "ff_alert": ["AAAAAAA", 0.35],
    "dojabi": ["DOJABI", 0.5],
    "oi-lucio": ["OI LUCIO", 0.75],
    "cha-maganera": ["CHA MAGANERA", 0.5],
    "iri-wara": ["IRI WARA", 0.5],
}

export function biasText(bias) {
    if (bias < -3) return "Strong low bias";
    if (bias < 0) return "Low bias";
    if (bias === 0) return "No bias";
    if (bias < 4) return "High bias";
    return "Strong high bias";
}