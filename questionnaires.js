// Questionários de anamnese para o PT e a nutricionista.
// Os modelos são fixos nesta fase; cada envio a um aluno fica em state.questionnaires.

const yes = ["Sim", "Não"];
const scale = (label, low, high, extra = {}) => ({ type: "scale", label, low, high, ...extra });

export const templates = [
    {
        id: "triagem", title: "Triagem de saúde", area: "both", filledBy: "member", repeat: false,
        summary: "Doenças, medicação, dores e contacto de emergência. Serve ao PT e à nutricionista.",
        sections: [
            ["Saúde", [
                { id: "heart", type: "yesno", label: "Algum médico lhe disse que tem um problema de coração ou tensão alta?", risk: "Sim" },
                { id: "chest", type: "yesno", label: "Sente dor no peito em repouso, no dia a dia ou quando faz exercício?", risk: "Sim" },
                { id: "dizzy", type: "yesno", label: "No último ano perdeu o equilíbrio por tonturas ou perdeu a consciência?", risk: "Sim" },
                { id: "chronic", type: "yesno", label: "Tem outra doença crónica diagnosticada (por exemplo diabetes, asma ou doença renal)?", risk: "Sim" },
                { id: "joints", type: "yesno", label: "Tem algum problema de ossos, articulações ou músculos que possa piorar com o exercício?", risk: "Sim" },
                { id: "medication", type: "yesno", label: "Toma medicação de forma regular?" },
                { id: "pregnant", type: "choice", label: "Está grávida ou teve um bebé nos últimos 6 meses?", options: ["Não", "Sim", "Não se aplica"], risk: "Sim" },
                { id: "doctor", type: "yesno", label: "Algum médico lhe disse para só fazer exercício com acompanhamento?", risk: "Sim" },
                { id: "details", type: "textarea", label: "Se respondeu sim a alguma pergunta, explique: doença, medicação, cirurgias", optional: true },
            ]],
            ["Emergência", [
                { id: "emergency", type: "text", label: "Contacto de emergência (nome e telemóvel)" },
            ]],
        ],
    },
    {
        id: "treino", title: "Anamnese de treino", area: "pt", filledBy: "member", repeat: false,
        summary: "Objetivo, experiência, lesões, disponibilidade e estilo de vida.",
        sections: [
            ["Objetivo", [
                { id: "goal", type: "choice", label: "Objetivo principal", options: ["Perder gordura", "Ganhar massa muscular", "Melhorar a condição física", "Saúde e bem-estar", "Preparar uma prova ou desporto", "Recuperar de uma lesão"] },
                { id: "goalDetail", type: "textarea", label: "O que gostava de conseguir nos próximos 3 meses?", optional: true },
            ]],
            ["Experiência", [
                { id: "experience", type: "choice", label: "Há quanto tempo treina?", options: ["Nunca treinei", "Menos de 6 meses", "6 meses a 2 anos", "Mais de 2 anos"] },
                { id: "lastActive", type: "choice", label: "Quando treinou de forma regular pela última vez?", options: ["Estou a treinar agora", "Há menos de 6 meses", "Há mais de 6 meses", "Nunca"] },
                { id: "likes", type: "multi", label: "Do que gosta mais?", options: ["Musculação", "Aulas de grupo", "Cardio", "Treino funcional", "Mobilidade", "Natação"], optional: true },
                { id: "dislikes", type: "text", label: "Exercícios ou atividades de que não gosta", optional: true },
                { id: "injuries", type: "textarea", label: "Lesões ou dores, antigas ou atuais", optional: true },
            ]],
            ["Disponibilidade e rotina", [
                { id: "days", type: "number", label: "Quantos dias por semana pode treinar?", min: 1, max: 7, step: 1 },
                { id: "minutes", type: "choice", label: "Quanto tempo por treino?", options: ["30 min", "45 min", "60 min", "90 min"] },
                { id: "work", type: "choice", label: "No trabalho passa o dia…", options: ["Sentado", "Em pé", "A fazer esforço físico", "Um pouco de tudo"] },
                { id: "sleep", type: "number", label: "Horas de sono por noite", min: 3, max: 12, step: .5, unit: "h" },
                scale("Nível de stress", "Baixo", "Muito alto", { id: "stress" }),
            ]],
        ],
    },
    {
        id: "avaliacao", title: "Avaliação física", area: "pt", filledBy: "professional", repeat: true,
        summary: "O PT regista medidas e testes na sessão. Repetir a cada 6 a 8 semanas.",
        sections: [
            ["Medidas", [
                { id: "weight", type: "number", label: "Peso", min: 30, max: 250, step: .1, unit: "kg" },
                { id: "height", type: "number", label: "Altura", min: 120, max: 220, step: 1, unit: "cm" },
                { id: "fat", type: "number", label: "Massa gorda", min: 3, max: 60, step: .1, unit: "%", optional: true },
                { id: "waist", type: "number", label: "Perímetro da cintura", min: 40, max: 200, step: .5, unit: "cm", optional: true },
                { id: "hip", type: "number", label: "Perímetro da anca", min: 50, max: 200, step: .5, unit: "cm", optional: true },
                { id: "arm", type: "number", label: "Perímetro do braço", min: 15, max: 70, step: .5, unit: "cm", optional: true },
                { id: "thigh", type: "number", label: "Perímetro da coxa", min: 30, max: 100, step: .5, unit: "cm", optional: true },
            ]],
            ["Sinais vitais", [
                { id: "pulse", type: "number", label: "Frequência cardíaca em repouso", min: 35, max: 140, step: 1, unit: "bpm", optional: true },
                { id: "pressure", type: "text", label: "Tensão arterial (por exemplo 120/80)", optional: true },
            ]],
            ["Testes", [
                { id: "pushups", type: "number", label: "Flexões em 1 minuto", min: 0, max: 150, step: 1, optional: true },
                { id: "squats", type: "number", label: "Agachamentos em 1 minuto", min: 0, max: 150, step: 1, optional: true },
                { id: "reach", type: "number", label: "Sentar e alcançar", min: -30, max: 50, step: .5, unit: "cm", optional: true },
                { id: "notes", type: "textarea", label: "Notas do PT", optional: true },
            ]],
        ],
    },
    {
        id: "nutricao", title: "Anamnese nutricional", area: "nutri", filledBy: "member", repeat: false,
        summary: "Objetivo, historial de dietas, intolerâncias, digestão e hábitos.",
        sections: [
            ["Objetivo", [
                { id: "goal", type: "choice", label: "Objetivo principal", options: ["Perder peso", "Ganhar massa muscular", "Manter o peso", "Comer melhor", "Rendimento desportivo", "Controlar uma doença"] },
                { id: "diets", type: "textarea", label: "Já fez dietas? Quais e com que resultado?", optional: true },
            ]],
            ["Alimentação", [
                { id: "pattern", type: "choice", label: "Tipo de alimentação", options: ["Come de tudo", "Vegetariana", "Vegana", "Sem glúten", "Outra"] },
                { id: "allergies", type: "text", label: "Alergias ou intolerâncias alimentares", optional: true },
                { id: "meals", type: "number", label: "Refeições por dia", min: 1, max: 8, step: 1 },
                { id: "water", type: "choice", label: "Água por dia", options: ["Menos de 1 litro", "1 a 1,5 litros", "1,5 a 2 litros", "Mais de 2 litros"] },
                { id: "alcohol", type: "choice", label: "Bebidas alcoólicas", options: ["Nunca", "Às vezes", "Todas as semanas", "Todos os dias"] },
                { id: "supplements", type: "text", label: "Suplementos que toma", optional: true },
                { id: "cooks", type: "choice", label: "Quem cozinha em casa?", options: ["Eu", "Outra pessoa", "Como fora quase sempre"] },
            ]],
            ["Digestão e apetite", [
                { id: "digestion", type: "multi", label: "Sente com frequência…", options: ["Inchaço", "Prisão de ventre", "Diarreia", "Azia", "Nada disto"], optional: true },
                scale("Apetite", "Pouco", "Muito", { id: "appetite" }),
                { id: "schedule", type: "textarea", label: "Horário de trabalho e das refeições", optional: true },
            ]],
        ],
    },
    {
        id: "registo", title: "Registo alimentar", area: "nutri", filledBy: "member", repeat: true,
        summary: "O que comeu num dia, refeição a refeição. Base para o plano alimentar.",
        sections: [
            ["O dia", [
                { id: "day", type: "choice", label: "Que dia vai descrever?", options: ["Dia de semana", "Fim de semana"] },
                { id: "breakfast", type: "textarea", label: "Pequeno-almoço: hora e o que comeu" },
                { id: "morning", type: "textarea", label: "Meio da manhã", optional: true },
                { id: "lunch", type: "textarea", label: "Almoço" },
                { id: "afternoon", type: "textarea", label: "Lanche", optional: true },
                { id: "dinner", type: "textarea", label: "Jantar" },
                { id: "evening", type: "textarea", label: "Ceia ou petiscos", optional: true },
                { id: "drinks", type: "text", label: "Bebidas ao longo do dia", optional: true },
                { id: "typical", type: "choice", label: "Foi um dia normal?", options: ["Sim", "Comi mais do que o costume", "Comi menos do que o costume"] },
            ]],
        ],
    },
    {
        id: "checkin", title: "Check-in de acompanhamento", area: "both", filledBy: "member", repeat: true,
        summary: "1 a 2 minutos, semanal ou quinzenal. Peso, energia, sono e cumprimento dos planos.",
        sections: [
            ["Como correu", [
                { id: "weight", type: "number", label: "Peso", min: 30, max: 250, step: .1, unit: "kg", optional: true },
                scale("Energia", "Muito baixa", "Muito alta", { id: "energy" }),
                scale("Qualidade do sono", "Má", "Ótima", { id: "sleep" }),
                scale("Fome ao longo do dia", "Pouca", "Muita", { id: "hunger" }),
                scale("Cumpri o plano de treino", "Nada", "Totalmente", { id: "training" }),
                scale("Cumpri o plano alimentar", "Nada", "Totalmente", { id: "diet" }),
                { id: "comment", type: "textarea", label: "Alguma coisa a contar ao PT ou à nutricionista?", optional: true },
            ]],
        ],
    },
];

export const template = (id) => templates.find((entry) => entry.id === id);
export const questions = (entry) => entry.sections.flatMap(([, list]) => list);

// Quem vê as respostas e quem pode enviar cada questionário.
const areas = { trainer: ["pt", "both"], nutritionist: ["nutri", "both"], manager: ["pt", "nutri", "both"] };
export const canSend = (role, entry) => (areas[role] ?? []).includes(entry.area);
export const canSeeAnswers = (role, entry) => role !== "manager" && (areas[role] ?? []).includes(entry.area);
export const sendable = (role) => templates.filter((entry) => entry.filledBy === "member" && canSend(role, entry));
export const fillable = (role) => templates.filter((entry) => role !== "manager" && canSend(role, entry));
export const defaults = {
    trainer: ["triagem", "treino"],
    nutritionist: ["triagem", "nutricao", "registo"],
    manager: ["triagem"],
};

function parseNumber(raw, question) {
    const value = Number(String(raw).replace(",", "."));
    if (!Number.isFinite(value) || value < question.min || value > question.max) {
        throw new Error(question.label + ": indica um valor entre " + question.min + " e " + question.max + ".");
    }
    return value;
}

// Lê o formulário e devolve as respostas e os alertas de risco.
export function readAnswers(entry, fields) {
    const answers = {};
    const risks = [];
    for (const question of questions(entry)) {
        const name = "q-" + question.id;
        let value = question.type === "multi" ? fields.getAll(name).map(String) : String(fields.get(name) ?? "").trim();
        const missing = Array.isArray(value) ? !value.length : value === "";
        if (missing) {
            if (!question.optional) throw new Error("Responde a: " + question.label);
            continue;
        }
        if (question.type === "number") value = parseNumber(value, question);
        if (question.type === "scale") value = Number(value);
        if (["choice", "yesno"].includes(question.type) && !(question.options ?? yes).includes(value)) throw new Error("Resposta inválida: " + question.label);
        if (question.type === "multi") value = value.filter((option) => question.options.includes(option));
        if (typeof value === "string") value = value.slice(0, 600);
        answers[question.id] = value;
        if (question.risk && value === question.risk) risks.push(question.label);
    }
    return { answers, risks };
}

// Exemplos para a demonstração, acrescentados uma única vez.
export function addQuestionnaireExamples(state) {
    if (state.questionnaires) return state;
    const answered = (id, unit, member, templateId, sentBy, filledBy, date, answers) => {
        const entry = template(templateId);
        const risks = questions(entry).filter((question) => question.risk && answers[question.id] === question.risk).map((question) => question.label);
        return { id, unit, member, template: templateId, status: "Respondido", sentBy, sentAt: date, answeredAt: date, filledBy, answers, risks };
    };
    const pending = (id, unit, member, templateId, sentBy, date) =>
        ({ id, unit, member, template: templateId, status: "Pendente", sentBy, sentAt: date, answers: {}, risks: [] });
    state.healthConsent = { m1: "2026-12-01", m5: "2026-12-03", ...(state.healthConsent ?? {}) };
    state.coaching ??= [];
    state.questionnaires = [
        answered("qa-m1-triagem", "lisboa", "m1", "triagem", "Rui Martins", "Mariana Costa", "2026-12-01", {
            heart: "Não", chest: "Não", dizzy: "Não", chronic: "Não", joints: "Sim", medication: "Não", pregnant: "Não", doctor: "Não",
            details: "Dor no joelho direito depois de correr. Entorse antiga em 2023.", emergency: "Paulo Costa · 912 000 111",
        }),
        answered("qa-m1-treino", "lisboa", "m1", "treino", "Rui Martins", "Mariana Costa", "2026-12-01", {
            goal: "Ganhar massa muscular", goalDetail: "Fazer 5 elevações seguidas e ganhar força nas pernas.",
            experience: "6 meses a 2 anos", lastActive: "Estou a treinar agora", likes: ["Musculação", "Mobilidade"],
            injuries: "Joelho direito sensível em impacto.", days: 4, minutes: "60 min", work: "Sentado", sleep: 7, stress: 3,
        }),
        answered("qa-m1-avaliacao", "lisboa", "m1", "avaliacao", "Rui Martins", "Rui Martins", "2026-12-02", {
            weight: 67.4, height: 168, fat: 24.5, waist: 72, hip: 98, pulse: 64, pressure: "118/76", pushups: 18, squats: 35, reach: 9,
            notes: "Evitar saltos nas primeiras semanas. Reforço de glúteo médio.",
        }),
        pending("qa-m1-nutricao", "lisboa", "m1", "nutricao", "Beatriz Lopes", "2026-12-13"),
        pending("qa-m1-checkin", "lisboa", "m1", "checkin", "Rui Martins", "2026-12-14"),
        pending("qa-m2-triagem", "lisboa", "m2", "triagem", "Gestão", "2026-12-12"),
        answered("qa-m5-triagem", "porto", "m5", "triagem", "Diogo Mendes", "Inês Matos", "2026-12-03", {
            heart: "Não", chest: "Não", dizzy: "Não", chronic: "Não", joints: "Não", medication: "Não", pregnant: "Não se aplica", doctor: "Não",
            emergency: "Rui Matos · 913 000 222",
        }),
        pending("qa-m5-treino", "porto", "m5", "treino", "Diogo Mendes", "2026-12-12"),
    ];
    return state;
}
