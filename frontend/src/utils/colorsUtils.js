
export const mainColor = "#af3a4c";

const PALETTE = [
    "#a40433", // 1 - template 1 (Concediu odihnă)
    "#3498db", // 2 - template 2 (Concediu special)
    "#ffee32", // 3 - template 3 (Medical)
    "#f77f00", // 4 - template 4 (Fără plată)
    "#32a852", // 5 - template 5 (Parental)
    "#9b59b6",
    "#1abc9c",
    "#e74c3c",
    "#34495e",
    "#f39c12",
    "#16a085",
    "#8e44ad",
    "#2980b9",
    "#27ae60",
    "#d35400",
    "#e91e63",
    "#3f51b5",
    "#00bcd4",
    "#795548",
    "#607d8b",
];

function hexToRgba(hex, opacity) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function paletteIndex(leaveTypeId, templateId) {
    if (templateId != null && templateId >= 1) {
        return (templateId - 1) % PALETTE.length;
    }
    return (leaveTypeId - 1) % PALETTE.length;
}

export function getLeaveTypeColor(leaveTypeId, templateId = null) {
    return PALETTE[paletteIndex(leaveTypeId, templateId)];
}

export function getLeaveTypeColorLowOpacity(leaveTypeId, templateId = null) {
    return hexToRgba(PALETTE[paletteIndex(leaveTypeId, templateId)], 0.5);
}
