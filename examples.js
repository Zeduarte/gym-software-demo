const day = "2026-12-14";
const memberNumbers = { m1: "1042", m2: "1043", m3: "1044", m4: "1045", m5: "2041", m6: "2042", m7: "2043", m8: "2044" };
const staffRoles = {
    s1: "manager", s2: "trainer", s3: "nutritionist",
    "porto-manager": "manager", "porto-trainer": "trainer", "porto-nutritionist": "nutritionist",
};

const extraMembers = [
    { id: "m7", name: "Leonor Ferreira", email: "leonor.ferreira@example.test", plan: "Horário reduzido", chip: "GS-2043", unit: "porto", status: "Ativo" },
    { id: "m8", name: "Bruno Reis", email: "bruno@example.test", plan: "Livre", chip: "GS-2044", unit: "porto", status: "Ativo" },
];

const extraStaff = [
    { id: "porto-manager", name: "Mafalda Rocha", role: "Gestora", shift: "09:00 – 17:00", unit: "porto" },
    { id: "porto-trainer", name: "Diogo Mendes", role: "Professor / PT", shift: "08:00 – 19:00", unit: "porto" },
    { id: "porto-nutritionist", name: "Teresa Sousa", role: "Nutricionista", shift: "10:00 – 18:00", unit: "porto" },
];

const programmes = [
    {
        id: "tr-full", name: "Força total A", category: "Força", focus: "Corpo inteiro · Semana 2 de 4", minutes: 45,
        exercises: [
            ["Agachamento", 3, 10, 35, 90, "Mantém o peito elevado e apoia o pé inteiro.", "Leg press"],
            ["Press de peito", 3, 10, 20, 75, "Controla a descida e mantém os pés assentes.", "Flexão inclinada"],
            ["Remada com halteres", 3, 12, 12, 60, "Evita rodar o tronco ao puxar.", "Remada no cabo"],
            ["Prancha", 3, 1, 0, 45, "Mantém a posição por cerca de 30 segundos em cada série.", "Dead bug"],
        ],
    },
    {
        id: "tr-lower", name: "Pernas e estabilidade", category: "Hipertrofia", focus: "Membros inferiores · Semana 2 de 4", minutes: 35,
        exercises: [
            ["Peso morto romeno", 3, 10, 30, 90, "Leva a anca para trás antes de descer.", "Pull-through no cabo"],
            ["Leg press", 3, 12, 60, 75, "Mantém as costas apoiadas.", "Agachamento goblet"],
            ["Elevação pélvica", 3, 12, 25, 60, "Faz uma pausa no topo.", "Ponte de glúteos"],
        ],
    },
    {
        id: "tr-upper", name: "Costas e ombros", category: "Força", focus: "Membros superiores · Semana 2 de 4", minutes: 40,
        exercises: [
            ["Puxada alta", 3, 10, 27.5, 75, "Puxa os cotovelos em direção ao chão.", "Puxada com elástico"],
            ["Press de ombros", 3, 10, 10, 75, "Mantém a carga estável acima dos ombros.", "Press com elástico"],
            ["Remada no cabo", 3, 12, 22.5, 60, "Termina o movimento com os ombros baixos.", "Remada com halteres"],
        ],
    },
];

const stories = [
    ["pilates", "Novas aulas de Reformer", "Aulas", "Já podes reservar o novo horário de Pilates Reformer. Experimenta uma aula e fala com a receção se for a tua primeira vez.", "Estúdio de Pilates com máquinas Reformer"],
    ["strength", "Uma nova zona de força", "Instalações", "Renovámos a zona de treino livre com mais espaço e novos halteres. A equipa está disponível para te mostrar o material.", "Zona de treino com halteres e bancos"],
    ["nutrition", "Semana de avaliação nutricional", "Bem-estar", "Durante esta semana podes reservar uma primeira avaliação para conversar sobre as tuas rotinas e objetivos.", "Refeição equilibrada num espaço de consulta"],
];

function addMissing(items, examples) {
    const ids = new Set(items.map((item) => item.id));
    items.push(...examples.filter((item) => !ids.has(item.id)));
}

function extraClasses(unit) {
    const instructor = unit === "lisboa" ? "Rui Martins" : "Diogo Mendes";
    const sessions = [
        ["express", "Força Express", "13:15", "Força", "Zona funcional"],
        ["mobility", "Mobilidade e Core", "17:15", "Mobilidade", "Estúdio 02"],
        ["box", "Circuito Funcional", "19:15", "Cardio", "Estúdio 01"],
    ];
    return sessions.map(([id, name, time, type, room], index) => ({
        id: unit + "-" + id, name, date: day, time, type, room, instructor, unit, limit: 12 + index,
        booked: index < 2 ? [unit === "lisboa" ? "m1" : "m5"] : [], wait: [], present: [],
    }));
}

function exampleTraining(member) {
    return programmes.map((plan) => ({
        ...plan, id: plan.id + "-" + member, member, owner: "trainer",
        exercises: plan.exercises.map(([name, sets, reps, load, rest, notes, alternative], index) => ({
            id: plan.id + "-" + member + "-e" + (index + 1), name, sets, reps, load, rest, notes, alternative,
        })),
    }));
}

function migrateTraining(state) {
    const unchangedSeed = (plan) => (
        plan.id === "tr1" && plan.name === "Força · Corpo inteiro" && plan.exercise === "Agachamento" &&
        plan.sets === 3 && plan.reps === 10 && plan.load === 35 && plan.notes === "Descanso de 90 segundos entre séries."
    ) || (
        plan.id === "tr2" && ["Trem superior", "Tren superior"].includes(plan.name) && plan.exercise === "Remada com halteres" &&
        plan.sets === 3 && plan.reps === 12 && plan.load === 12 && plan.notes === "Mantém o movimento controlado."
    );
    state.training = state.training
        .filter((plan) => !unchangedSeed(plan) || state.sets.some((entry) => entry.plan === plan.id))
        .map((plan) => plan.exercises ? plan : {
            id: plan.id, member: plan.member, name: plan.name, category: "Força", focus: "Plano anterior", minutes: 25, owner: "trainer",
            exercises: [{ id: plan.id + "-e1", name: plan.exercise, sets: plan.sets, reps: plan.reps, load: plan.load, rest: 90, notes: plan.notes, alternative: "" }],
        });
    for (const entry of state.sets) entry.exerciseId ??= entry.plan + "-e1";
}

function addWorkoutHistory(state, member) {
    for (const [index, plan] of exampleTraining(member).entries()) {
        const date = "2026-12-" + String(8 + 2 * index).padStart(2, "0");
        const id = "hist-" + plan.id;
        addMissing(state.training, [plan]);
        addMissing(state.workoutSessions, [{ id, member, plan: plan.id, title: plan.name, date, completed: true }]);
        addMissing(state.sets, plan.exercises.flatMap((exercise) => Array.from({ length: exercise.sets }, (_, set) => ({
            id: id + "-" + exercise.id + "-" + set, session: id, date, plan: plan.id, member, exerciseId: exercise.id,
            exercise: exercise.name, reps: exercise.reps - Math.min(exercise.reps - 1, set % 2),
            load: Math.max(0, exercise.load - 2.5 * (index + 1)), type: "Normal",
        }))));
    }
}

function addSecondaryExamples(state, member, index) {
    addWorkoutHistory(state, member.id);
    addMissing(state.nutrition, [
        { id: member.id + "-breakfast", member: member.id, meal: "Pequeno-almoço", food: "Tostas integrais com queijo fresco", notes: "Alternativa: iogurte com fruta." },
        { id: member.id + "-lunch", member: member.id, meal: "Almoço", food: "Batata e legumes assados com feijão", notes: "Exemplo para levar na marmita." },
        { id: member.id + "-snack", member: member.id, meal: "Lanche", food: "Fruta da época e iogurte", notes: "Refeição de exemplo." },
    ]);
    addMissing(state.diary, [
        { id: member.id + "-diary-1", member: member.id, date: "2026-12-10", meal: "Pequeno-almoço", food: "Iogurte, aveia e maçã" },
        { id: member.id + "-diary-2", member: member.id, date: "2026-12-12", meal: "Almoço", food: "Sopa de legumes e sandes" },
        { id: member.id + "-diary-3", member: member.id, date: "2026-12-13", meal: "Jantar", food: "Ovos, batata e salada" },
    ]);
    addMissing(state.measurements, ["08", "11", "13"].map((day, offset) => ({
        id: member.id + "-weight-" + day, member: member.id, date: "2026-12-" + day,
        weight: Number((63.5 + index * 2.6 - offset * .2).toFixed(1)), source: offset === 1 ? "Nutricionista" : "Sócio",
    })));
    addMissing(state.dues, [0, 1, 2].map((offset) => ({
        id: member.id + "-payment-" + offset, member: member.id, date: "2026-" + ["09", "10", "11"][offset] + "-14",
        value: member.plan === "Performance" ? 49 : 35, status: "Pago", method: ["SEPA", "Multibanco", "MB WAY"][offset],
        document: "DEMO FT 2026/" + (52 + 3 * index + offset),
    })));
    if (member.status === "Ativo") {
        for (const session of extraClasses(member.unit)) {
            const target = state.classes.find((entry) => entry.id === session.id);
            if (target && !target.cancelled && !target.booked.includes(member.id) && target.booked.length < target.limit) {
                target.booked.push(member.id);
            }
        }
    }
}

export function enrichExamples(state) {
    addMissing(state.members, extraMembers.map((member) => ({ ...member })));
    addMissing(state.staff, extraStaff.map((person) => ({ ...person })));
    let next = Math.max(2100, ...state.members.map((member) => Number(member.number) || 0));
    for (const member of state.members) {
        const sample = memberNumbers[member.id];
        member.number ??= sample ?? String(++next);
        member.phone ??= sample ? "+351 910 000 " + member.number.slice(-3) : "";
    }
    for (const person of state.staff) {
        person.demoRole ??= staffRoles[person.id] ?? null;
        person.email ??= person.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, ".") + "@example.test";
        person.phone ??= "+351 920 000 " + String(state.staff.indexOf(person) + 1).padStart(3, "0");
    }

    state.news ??= [];
    state.workoutSessions ??= [];
    migrateTraining(state);

    for (const [unit, member, professional, coach] of [
        ["lisboa", "m1", "Beatriz Lopes", "Rui Martins"],
        ["porto", "m5", "Teresa Sousa", "Diogo Mendes"],
    ]) {
        addMissing(state.classes, extraClasses(unit));
        addMissing(state.news, stories.map(([id, title, category, content, alt], index) => ({
            id: unit + "-news-" + id, unit, title, category, content, alt, photo: "./news-" + id + ".webp",
            published: "2026-12-" + (14 - index) + "T09:00:00", status: "Publicado",
        })));
        addWorkoutHistory(state, member);
        addMissing(state.measurements, [
            { id: member + "-weight-1", member, date: "2026-12-08", weight: unit === "lisboa" ? 67.3 : 72.9, source: "Sócio" },
            { id: member + "-weight-2", member, date: "2026-12-11", weight: unit === "lisboa" ? 67.2 : 72.6, source: "Nutricionista" },
            { id: member + "-weight-3", member, date: "2026-12-13", weight: unit === "lisboa" ? 67.1 : 72.5, source: "Sócio" },
        ]);
        addMissing(state.nutrition, [
            { id: member + "-meal-1", member, meal: "Lanche", food: "Iogurte e fruta", notes: "Exemplo para levar para o ginásio." },
            { id: member + "-meal-2", member, meal: "Jantar", food: "Peixe, batata assada e legumes", notes: "Consulta o plano quando mudares a rotina." },
            ...(unit === "porto" ? [{ id: member + "-meal-3", member, meal: "Almoço", food: "Arroz e grão-de-bico com legumes", notes: "Registo demonstrativo." }] : []),
        ]);
        addMissing(state.diary, [
            { id: member + "-diary-1", member, date: "2026-12-13", meal: "Pequeno-almoço", food: "Pão integral, iogurte e pera" },
            { id: member + "-diary-2", member, date: "2026-12-13", meal: "Almoço", food: "Salada de grão com arroz" },
            { id: member + "-diary-3", member, date: "2026-12-12", meal: "Lanche", food: "Maçã e iogurte natural" },
        ]);
        addMissing(state.appointments, [
            { id: unit + "-pt", unit, member, type: "Treino pessoal", professional: coach, date: "2026-12-16", time: "17:30", status: "Marcada" },
            { id: unit + "-consult", unit, member, type: "Nutrição", professional, date: "2026-12-17", time: "16:30", status: "Marcada" },
            { id: unit + "-consult2", unit, member, type: "Nutrição", professional, date: "2026-12-19", time: "11:00", status: "Marcada" },
            { id: unit + "-consult3", unit, member, type: "Nutrição", professional, date: "2026-12-20", time: "12:00", status: "Marcada" },
            { id: unit + "-pt2", unit, member, type: "Treino pessoal", professional: coach, date: "2026-12-18", time: "17:30", status: "Marcada" },
            { id: unit + "-pt3", unit, member, type: "Treino pessoal", professional: coach, date: "2026-12-20", time: "10:00", status: "Marcada" },
        ]);
        addMissing(state.dues, [0, 1, 2].map((index) => ({
            id: member + "-invoice-" + index, member, date: "2026-" + (9 + index < 10 ? "0" : "") + (9 + index) + "-14", value: unit === "lisboa" ? 49 : 35,
            status: "Pago", method: ["MB WAY", "SEPA", "Multibanco"][index],
            document: "DEMO FT 2026/" + ((unit === "lisboa" ? 91 : 94) + index),
        })));
        const account = state.members.find((person) => person.id === member);
        addMissing(state.audit, [
            { id: unit + "-login-1", unit, time: day + "T09:23:00", label: "Iniciou sessão na app", type: "Login", actor: coach },
            { id: unit + "-login-2", unit, time: day + "T09:21:00", label: "Iniciou sessão na app", type: "Login", actor: professional },
            { id: unit + "-login-3", unit, time: day + "T09:19:00", label: "Iniciou sessão na app", type: "Login", actor: account.name + " · Sócio n.º " + account.number },
        ]);
    }

    state.members.filter((member) => ["m2", "m3", "m4", "m6", "m7", "m8"].includes(member.id)).forEach((member, index) =>
        addSecondaryExamples(state, member, index));
    for (const entry of state.audit) {
        entry.actor ??= entry.type === "Acesso" ? "Receção" : "Demonstração anterior";
    }
    state.version = 2;
    return state;
}
