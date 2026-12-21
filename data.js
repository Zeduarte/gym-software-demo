import { enrichExamples } from "./examples.js";
import { addQuestionnaireExamples } from "./questionnaires.js";

export const demoDay = "2026-12-14";
export const storageKey = "gymsoftware.demo.v1";

export const units = {
    lisboa: { name: "Lisboa · Saldanha", capacity: 45, description: "Ginásio, estúdio e área de treino pessoal" },
    porto: { name: "Porto · Boavista", capacity: 35, description: "Ginásio e estúdio de aulas" },
};

export const roles = {
    member: { title: "Sócio", name: "Mariana Costa", initials: "MC", section: "Início" },
    trainer: { title: "Professor / PT", name: "Rui Martins", initials: "RM", section: "Treino" },
    nutritionist: { title: "Nutricionista", name: "Beatriz Lopes", initials: "BL", section: "Nutrição" },
    manager: { title: "Gestão", name: "Joana Ribeiro", initials: "JR", section: "Visão geral" },
};

export const euro = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" });
export const money = (value) => euro.format(value);
export const number = (value) => new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 }).format(value);
export function formatDate(date, options = { day: "2-digit", month: "short" }) {
    return new Intl.DateTimeFormat("pt-PT", options).format(new Date(date + "T12:00:00"));
}

export const exercises = [
    "Agachamento", "Peso morto romeno", "Press de peito", "Remada com halteres", "Prancha", "Leg press",
    "Puxada alta", "Elevação pélvica", "Press de ombros", "Remada no cabo", "Flexão inclinada",
    "Agachamento goblet", "Dead bug", "Ponte de glúteos", "Press com elástico", "Puxada com elástico",
    "Pull-through no cabo", "Supino inclinado com barra",
];
const exerciseVideoBase = "https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/";
export const exerciseVideos = [
    { exercise: "Agachamento", title: "Agachamento com barra", group: "Pernas", file: "barbell-back-squat" },
    { exercise: "Leg press", title: "Leg press", group: "Pernas", file: "leg-press" },
    { exercise: "Press de peito", title: "Supino plano com halteres", group: "Peito", file: "dumbbell-bench-press" },
    { exercise: "Supino inclinado com barra", title: "Supino inclinado com barra", group: "Peito", file: "incline-bench-press" },
].map(({ file, ...video }) => ({ ...video, url: exerciseVideoBase + file + ".mp4" }));

export const memberLabel = (member) => member ? member.name + " · Sócio n.º " + member.number : "Sócio";
export const auditTime = () => new Date().toISOString();
export const uid = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);

function baseSeed() {
    return {
        version: 1,
        unit: "lisboa",
        role: "member",
        members: [
            { id: "m1", name: "Mariana Costa", email: "mariana@example.test", plan: "Performance", chip: "GS-1042", unit: "lisboa", status: "Ativo" },
            { id: "m2", name: "Miguel Duarte", email: "miguel@example.test", plan: "Livre", chip: "GS-1043", unit: "lisboa", status: "Ativo" },
            { id: "m3", name: "Sara Almeida", email: "sara@example.test", plan: "Performance", chip: "GS-1044", unit: "lisboa", status: "Ativo" },
            { id: "m4", name: "Tiago Santos", email: "tiago@example.test", plan: "Horário reduzido", chip: "GS-1045", unit: "lisboa", status: "Congelado" },
            { id: "m5", name: "Inês Matos", email: "ines@example.test", plan: "Livre", chip: "GS-2041", unit: "porto", status: "Ativo" },
            { id: "m6", name: "André Rocha", email: "andre@example.test", plan: "Performance", chip: "GS-2042", unit: "porto", status: "Ativo" },
        ],
        dues: [
            { id: "q1", member: "m1", date: "2026-12-14", value: 49, status: "Falhado", method: "SEPA" },
            { id: "q2", member: "m2", date: "2026-12-12", value: 35, status: "Pago", method: "SEPA", document: "DEMO FT 2026/101" },
            { id: "q3", member: "m3", date: "2026-12-15", value: 49, status: "Pendente", method: "Multibanco" },
            { id: "q4", member: "m5", date: "2026-12-14", value: 35, status: "Pago", method: "MB WAY", document: "DEMO FT 2026/102" },
            { id: "q5", member: "m6", date: "2026-12-16", value: 49, status: "Pendente", method: "SEPA" },
        ],
        classes: [
            { id: "a1", name: "Pilates Reformer", date: demoDay, time: "09:30", instructor: "Rui Martins", room: "Estúdio 01", limit: 1, booked: ["m2"], wait: ["m3"], present: [], unit: "lisboa", type: "Pilates" },
            { id: "a2", name: "Power Cycle", date: demoDay, time: "12:15", instructor: "Catarina Silva", room: "Estúdio 02", limit: 12, booked: ["m2", "m3"], wait: [], present: [], unit: "lisboa", type: "Cardio" },
            { id: "a3", name: "Força Total", date: demoDay, time: "18:30", instructor: "Rui Martins", room: "Zona funcional", limit: 10, booked: ["m1", "m2", "m3"], wait: [], present: [], unit: "lisboa", type: "Força" },
            { id: "a4", name: "Mobilidade", date: "2026-12-15", time: "10:00", instructor: "Catarina Silva", room: "Estúdio 01", limit: 14, booked: [], wait: [], present: [], unit: "lisboa", type: "Mobilidade" },
            { id: "a5", name: "Pilates Mat", date: demoDay, time: "11:00", instructor: "Sofia Luz", room: "Estúdio 01", limit: 12, booked: ["m5"], wait: [], present: [], unit: "porto", type: "Pilates" },
        ],
        leads: [
            { id: "l1", name: "Leonor Dias", email: "leonor@example.test", source: "Website", stage: "Novo", unit: "lisboa" },
            { id: "l2", name: "Daniel Nunes", email: "daniel@example.test", source: "Indicação", stage: "Visita marcada", unit: "lisboa" },
            { id: "l3", name: "Rita Neves", email: "rita@example.test", source: "Balcão", stage: "Proposta", unit: "lisboa" },
            { id: "l4", name: "João Lima", email: "joao@example.test", source: "Website", stage: "Novo", unit: "porto" },
        ],
        staff: [
            { id: "s1", name: "Joana Ribeiro", role: "Gestora", shift: "09:00 – 17:00", unit: "lisboa" },
            { id: "s2", name: "Rui Martins", role: "Professor / PT", shift: "08:00 – 19:00", unit: "lisboa" },
            { id: "s3", name: "Beatriz Lopes", role: "Nutricionista", shift: "10:00 – 18:00", unit: "lisboa" },
            { id: "s4", name: "Catarina Silva", role: "Professora", shift: "10:00 – 17:00", unit: "lisboa" },
            { id: "s5", name: "Sofia Luz", role: "Professora", shift: "09:00 – 16:00", unit: "porto" },
        ],
        appointments: [
            { id: "t1", member: "m1", type: "Treino pessoal", professional: "Rui Martins", date: demoDay, time: "17:00", status: "Marcada", unit: "lisboa" },
            { id: "t2", member: "m1", type: "Nutrição", professional: "Beatriz Lopes", date: "2026-12-15", time: "16:30", status: "Marcada", unit: "lisboa" },
        ],
        training: [
            { id: "tr1", member: "m1", name: "Força · Corpo inteiro", exercise: "Agachamento", sets: 3, reps: 10, load: 35, notes: "Descanso de 90 segundos entre séries." },
            { id: "tr2", member: "m1", name: "Trem superior", exercise: "Remada com halteres", sets: 3, reps: 12, load: 12, notes: "Mantém o movimento controlado." },
        ],
        sets: [],
        nutrition: [
            { id: "n1", member: "m1", meal: "Pequeno-almoço", food: "Iogurte natural, aveia e fruta", notes: "Alternativa registada: pão integral e iogurte." },
            { id: "n2", member: "m1", meal: "Almoço", food: "Arroz integral, leguminosas e legumes", notes: "Plano fictício para demonstração." },
        ],
        measurements: [
            { id: "w1", member: "m1", date: "2026-11-30", weight: 67.8, source: "Sócio" },
            { id: "w2", member: "m1", date: "2026-12-07", weight: 67.4, source: "Nutricionista" },
        ],
        diary: [],
        campaigns: [
            { id: "c1", title: "Volta ao teu ritmo", audience: "Sócios ativos", channel: "E-mail", content: "Reserva a tua próxima aula.", status: "Rascunho", unit: "lisboa" },
        ],
        products: [
            { id: "p1", name: "Água mineral 500 ml", stock: 32, price: 1.5, unit: "lisboa" },
            { id: "p2", name: "Barra de cereais", stock: 12, price: 2.5, unit: "lisboa" },
            { id: "p3", name: "Toalha de treino", stock: 4, price: 12, unit: "lisboa" },
            { id: "p4", name: "Água mineral 500 ml", stock: 20, price: 1.5, unit: "porto" },
        ],
        sales: [],
        access: [
            { id: "ac1", unit: "lisboa", name: "Miguel Duarte", member: "m2", result: "Entrada", reason: "Chip válido", time: "09:12" },
            { id: "ac2", unit: "lisboa", name: "Sara Almeida", member: "m3", result: "Entrada", reason: "Chip válido", time: "09:06" },
        ],
        inside: { lisboa: ["m2", "m3"], porto: [] },
        settings: { offline: false, marketing: true },
        audit: [
            { id: "au1", unit: "lisboa", time: demoDay + "T09:12:00", label: "Miguel Duarte entrou no ginásio", type: "Acesso" },
            { id: "au2", unit: "lisboa", time: demoDay + "T08:54:00", label: "A quota de Mariana Costa requer atenção", type: "Pagamentos" },
            { id: "au3", unit: "lisboa", time: demoDay + "T08:40:00", label: "Sara Almeida entrou na lista de espera", type: "Aulas" },
        ],
    };
}

export const seed = () => addQuestionnaireExamples(enrichExamples(baseSeed()));

export function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        if (saved?.version === 2) return addQuestionnaireExamples(saved);
        if (saved?.version === 1) return addQuestionnaireExamples(enrichExamples(saved));
    } catch {
        // The demo can run in memory when the browser blocks storage.
    }
    return seed();
}

export function save(state) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(state));
        return true;
    } catch {
        // The active tab still keeps its demo state.
        return false;
    }
}

export function docNumber(state, type) {
    const issued = state.dues.flatMap((due) => [due.document, due.credit]).filter(Boolean);
    const next = Math.max(100, ...issued.map((document) => Number(document.split("/").at(-1)) || 0)) + 1;
    return "DEMO " + type + " 2026/" + next;
}

export function setBooking(session, member) {
    if (session.cancelled) throw new Error("Esta aula foi cancelada.");
    if (session.booked.includes(member)) {
        session.booked = session.booked.filter((id) => id !== member);
        session.present = session.present.filter((id) => id !== member);
        if (session.wait.length && session.booked.length < session.limit) {
            session.booked.push(session.wait.shift());
        }
        return "Reserva cancelada. A lista de espera foi atualizada.";
    }
    if (session.wait.includes(member)) {
        session.wait = session.wait.filter((id) => id !== member);
        return "Removido da lista de espera.";
    }
    if (session.booked.length >= session.limit) {
        session.wait.push(member);
        return "Sócio adicionado à lista de espera.";
    }
    session.booked.push(member);
    return "Reserva confirmada.";
}
