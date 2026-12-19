// Cores da marca: as cores azuis do CSS são variáveis (--c-<hex>) que aqui se rodam de matiz.
export const brandColors = ["2b6be0", "e8f0fe", "1f55b8", "12306b", "1c4aa0", "b9d0f544", "9bbcdf13", "9bbcdf0a", "cfe0ff", "eef4ff", "a8c0ea", "1d4ed8", "e8eefc", "6f9cec", "c6d8f7", "e3ecfb", "dde6f5", "14284d10", "f1f5fd", "18274a30", "2f64c4", "12213f", "1c3a70", "0a132830", "0e2347", "dbe8ff", "dae5f5", "14284d", "e4ebf7", "6fa0f5", "18274a18", "4c8dff", "1b2c4d", "8db8ff", "06142e", "172a4a", "24457f", "14264a", "2a5bb0", "0a132855"];

// [nome, matiz, fator de luminosidade para tons médios/escuros: verdes e âmbares parecem mais claros que o azul]
export const brandHues = { blue: ["Azul", 221, 1], green: ["Verde", 158, 0.66], amber: ["Âmbar", 32, 0.74], purple: ["Roxo", 268, 1], rose: ["Rosa", 338, 0.9] };

function rotate(hex, delta, tone) {
    const channel = (index) => parseInt(hex.slice(index, index + 2), 16) / 255;
    const [r, g, b] = [channel(0), channel(2), channel(4)];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const lightness = (max + min) / 2;
    const l = lightness < 0.62 ? lightness * tone : lightness;
    const d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * lightness - 1));
    let h = d === 0 ? 0 : max === r ? ((g - b) / d + (g < b ? 6 : 0)) * 60 : max === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
    h = (h + delta + 360) % 360;
    const f = (n) => {
        const k = (n + h / 30) % 12;
        const value = l - (s * Math.min(l, 1 - l)) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
        return Math.round(value * 255).toString(16).padStart(2, "0");
    };
    return f(0) + f(8) + f(4) + hex.slice(6);
}

export function applyBrand(name) {
    const root = document.documentElement.style;
    name = brandHues[name] ? name : "blue";
    const hue = brandHues[name][1];
    for (const hex of brandColors) {
        if (hue === brandHues.blue[1]) root.removeProperty("--c-" + hex);
        else root.setProperty("--c-" + hex, "#" + rotate(hex, hue - brandHues.blue[1], brandHues[name][2]));
    }
}
