import { auditTime, demoDay, docNumber, exerciseVideos, exercises, formatDate, load, memberLabel, money, number, roles, save, seed, setBooking, uid, units } from "./data.js";
import { allowedMobileRoute, badge, button, e, field, icon, input, moduleLinks, questionnaireAnswers, questionnaireFields, routes, select, view } from "./views.js";
import { canSeeAnswers, defaults, fillable, readAnswers, sendable, template } from "./questionnaires.js";
import { applyBrand, brandHues } from "./brand.js";
import { activeWorkout, displayExercise, lastSet, seriesTypes, sessionSets, workoutCategories, workoutVolume } from "./workouts.js";

const shell = document.querySelector("#shell");
const dialog = document.querySelector("#dialog");
const toast = document.querySelector("#toast");
const stages = ["Novo", "Visita marcada", "Proposta", "Convertido"];
const paymentMethods = ["SEPA", "MB WAY", "Multibanco", "Cartão", "Numerário"];
const plans = ["Livre", "Performance", "Horário reduzido"];
const meals = ["Pequeno-almoço", "Almoço", "Lanche", "Jantar", "Ceia"];
const filters = { member: "", memberStatus: "Todos", dueStatus: "Todos", day: demoDay, period: "Últimos 7 dias", coachMember: "", catalog: "", trainingPlan: "", trainingTab: "Planos", student: "", studentSearch: "", restUntil: 0 };
let catalog = [];
let state = load();
state.notifications ??= [
    { id: "n1", unit: "lisboa", member: "m1", time: demoDay + "T08:00:00", text: "A tua quota de 49,00 € falhou. Regulariza para continuares a entrar no ginásio." },
    { id: "n2", unit: "lisboa", member: "m1", time: demoDay + "T07:30:00", text: "Força Total às 18:30 está confirmada. Bom treino!" },
];
let toastTimer;
let dialogReturnFocus;
let loggedProfile;
let lastScreen;
const sessionKey = "gymsoftware.demo.session";
const demoPassword = "demo1234";
const readSession = () => {
    try { return JSON.parse(sessionStorage.getItem(sessionKey)); } catch { return null; }
};
const writeSession = (value) => {
    try { value ? sessionStorage.setItem(sessionKey, JSON.stringify(value)) : sessionStorage.removeItem(sessionKey); } catch { /* in memory only */ }
};
let session = readSession();
const themeKey = "gymsoftware.theme";
const readTheme = () => {
    try { return ["light", "dark", "system"].includes(localStorage.getItem(themeKey)) ? localStorage.getItem(themeKey) : "system"; } catch { return "system"; }
};
let theme = readTheme();
const darkQuery = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
    const dark = theme === "dark" || (theme === "system" && darkQuery.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0f141a" : "#f5f6f8");
}
darkQuery.addEventListener("change", () => { if (theme === "system") applyTheme(); });
applyTheme();
const plain = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const demoAccounts = () => [
    ...state.members.map((person) => ({ email: person.email, role: "member", id: person.id, unit: person.unit, name: person.name })),
    ...state.staff.filter((person) => person.demoRole).map((person) => ({ email: plain(person.name.split(" ")[0]) + "@example.test",
        role: person.demoRole, id: person.id, unit: person.unit, name: person.name })),
];

const local = (collection) => state[collection].filter((entry) => entry.unit === state.unit);
const lookup = (collection, id) => state[collection].find((item) => item.id === id);
const memberName = (id) => memberLabel(lookup("members", id));
const dues = () => state.dues.filter((due) => lookup("members", due.member)?.unit === state.unit);
const blocked = (id) => state.dues.some((due) => due.member === id && due.status === "Falhado");
const requireItem = (item) => {
    if (!item) throw new Error("Este registo já não está disponível nesta unidade.");
    return item;
};
const scoped = (collection, id) => requireItem(local(collection).find((item) => item.id === id));

function context() {
    const requested = location.hash.slice(1) || "overview";
    const route = requested.startsWith("app") && !allowedMobileRoute(state.role, requested) ? "app" :
        routes.has(requested) ? requested : "overview";
    const members = local("members");
    const preferred = state.mobileMembers?.[state.unit] ?? (state.unit === "lisboa" ? "m1" : "m5");
    const member = members.find((item) => item.id === preferred) ?? members[0];
    const role = route.startsWith("app") ? state.role : "manager";
    const profile = role === "member" ? member : local("staff").find((person) => person.demoRole === role);
    const assigned = role === "trainer" ? new Set([
        ...local("appointments").filter((entry) => entry.type === "Treino pessoal" && entry.professional === profile?.name && entry.status !== "Cancelada").map((entry) => entry.member),
        ...(state.coaching ?? []).filter((entry) => entry.unit === state.unit && entry.trainer === profile?.name).map((entry) => entry.member),
        ...local("classes").filter((entry) => !entry.cancelled && entry.instructor === profile?.name)
            .flatMap((entry) => [...entry.booked, ...entry.wait, ...entry.present]),
    ]) : null;
    const roster = assigned ? members.filter((person) => assigned.has(person.id)) : members;
    const subject = roster.find((person) => person.id === filters.coachMember) ??
        (roster.includes(member) ? member : roster[0]);
    return { theme, session, login: route.startsWith("app") && !session, accounts: demoAccounts(), demoPassword, state, route, role, filters, member, subject, profile, roster, name: memberName, local, blocked, scopedDues: dues(), catalog };
}

let lastBrand;
function syncBrand() {
    const name = state.settings?.brand ?? "blue";
    if (name === lastBrand) return;
    lastBrand = name;
    applyBrand(name);
}

function render(focusMain = false) {
    syncBrand();
    const active = document.activeElement;
    const control = active?.dataset?.control;
    const range = active instanceof HTMLInputElement ? [active.selectionStart, active.selectionEnd] : [];
    const ctx = context();
    const screen = [ctx.route, ctx.role, filters.student, filters.trainingPlan, filters.trainingTab].join("/");
    const previousRail = screen === lastScreen ? shell.querySelector("[data-news-rail]")?.scrollLeft : 0;
    shell.innerHTML = view(ctx);
    if (screen !== lastScreen) shell.querySelector(".app-screen")?.classList.add("screen-enter");
    lastScreen = screen;
    const rail = shell.querySelector("[data-news-rail]");
    if (rail && previousRail) rail.scrollLeft = previousRail;
    if (rail) syncNewsRail(rail);
    if (focusMain) {
        shell.querySelector("main")?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
    } else if (control) {
        const replacement = shell.querySelector('[data-control="' + control + '"]');
        replacement?.focus({ preventScroll: true });
        if (range[0] !== null && range.length) replacement?.setSelectionRange(...range);
    }
    tickRest();
    document.title = (shell.querySelector("h1")?.textContent ?? "Demonstração") + " | Gym Core";
}

function announce(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 3800);
}

function notify(ids, text) {
    state.notifications ??= [];
    for (const member of ids) state.notifications.unshift({ id: uid(), unit: state.unit, member, time: auditTime(), text });
    state.notifications.length = Math.min(state.notifications.length, 60);
}

function audit(message, type, actor = null) {
    const { profile, route } = context();
    state.audit.unshift({ id: uid(), unit: state.unit, time: auditTime(), label: message, type,
        actor: actor ?? (route.startsWith("app") && state.role === "member" ? memberLabel(profile) : profile?.name ?? "Gestão") });
}

function recordAppLogin() {
    const { route, profile } = context();
    if (!route.startsWith("app") || !profile || !session) return;
    const current = state.unit + "/" + state.role + "/" + profile.id;
    if (loggedProfile === current) return;
    loggedProfile = current;
    audit("Iniciou sessão na app", "Login");
    save(state);
}

function commit(message, type) {
    audit(message, type);
    save(state);
    render();
    announce(message);
}

function open(title, body) {
    if (!dialog.open) dialogReturnFocus = document.activeElement;
    dialog.innerHTML = '<header class="panel-head"><h2 id="dialog-title">' + e(title) +
        '</h2><button class="button secondary icon-only" type="button" data-action="dialog-close" aria-label="Fechar">' +
        icon("close", 16) + '</button></header>' + body;
    if (!dialog.open) dialog.showModal();
    (dialog.querySelector("input:not([type=hidden]), select, textarea") ?? dialog.querySelector("button"))?.focus();
}

function form(name, id, fields, submit = "Guardar") {
    return '<form class="fields" data-form="' + e(name) + '" data-id="' + e(id) + '">' + fields +
        '<p class="form-error" role="alert"></p><div class="actions">' + button("Fechar", "dialog-close") +
        '<button type="submit" class="button primary">' + e(submit) + '</button></div></form>';
}

const textField = (label, name, value = "", type = "text", constraints = "required maxlength=90") =>
    field(label, input(name, value, type, constraints));
const selectField = (label, name, choices, value) => field(label, select(name, choices, value));
const memo = (label, name, value = "") =>
    field(label, '<textarea name="' + e(name) + '" maxlength="360">' + e(value) + '</textarea>');
const memberChoices = () => local("members").map((member) => [member.id, memberLabel(member)]);
const phoneField = (value) => textField("Telemóvel", "phone", value ?? "", "tel", 'required maxlength=24 autocomplete="tel"');

function memberEdit(id, lead) {
    const member = id ? scoped("members", id) : null;
    return open(member ? "Editar ficha de sócio" : "Nova inscrição", form("member", id,
        (lead ? '<input type="hidden" name="lead" value="' + e(lead.id) + '">' : "") +
        (member ? '<p class="hint">' + e("Sócio n.º " + member.number) + '</p>' : "") +
        textField("Nome", "name", member?.name ?? lead?.name) +
        textField("E-mail", "email", member?.email ?? lead?.email, "email") + phoneField(member?.phone) +
        selectField("Plano", "plan", plans, member?.plan) +
        textField("Chip de demonstração", "chip", member?.chip ?? "GS-" + uid().slice(0, 5).toUpperCase()) +
        selectField("Estado da adesão", "status", ["Ativo", "Congelado", "Cancelado"], member?.status) +
        (member ? "" : templateChoices("manager", null, defaults.manager))));
}

function scan(chip, selectedId = null) {
    const key = chip.trim().toLocaleLowerCase("pt");
    const matches = local("members").filter((person) => person.name.toLocaleLowerCase("pt") === key);
    const credential = state.members.find((person) => person.chip.toLocaleLowerCase("pt") === key);
    if (!selectedId && !credential && matches.length > 1) throw new Error("Há vários sócios com este nome. Usa o chip ou o número de sócio.");
    const member = selectedId ? scoped("members", selectedId) :
        credential ?? local("members").find((person) => person.number === key) ?? matches[0];
    const inside = state.inside[state.unit];
    const existing = member && inside.includes(member.id);
    let result = "Recusada";
    let reason = "Credencial desconhecida";
    if (existing) {
        result = "Saída";
        reason = "Saída registada";
        state.inside[state.unit] = inside.filter((id) => id !== member.id);
    } else if (member) {
        if (member.unit !== state.unit) reason = "Plano associado a outra unidade";
        else if (member.status !== "Ativo") reason = "Adesão " + member.status.toLocaleLowerCase("pt");
        else if (blocked(member.id)) reason = "Quota em atraso";
        else if (inside.length >= units[state.unit].capacity) reason = "Lotação atingida";
        else {
            result = "Entrada";
            reason = state.settings.offline ? "Chip validado em modo offline simulado" : "Chip e quota válidos";
            inside.push(member.id);
        }
    }
    const name = member ? memberLabel(member) : chip;
    if (member && result === "Recusada") notify([member.id], "Passe recusado: " + reason.toLocaleLowerCase("pt") + ".");
    state.access.unshift({ id: uid(), unit: state.unit, name, member: member?.id, result, reason,
        time: new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }) });
    commit(name + " · " + result + " · " + reason, "Acesso");
}

function manageClass(id) {
    const session = scoped("classes", id);
    const bookings = session.booked.map((member) => '<div class="row-item"><span class="row-main"><strong>' + e(memberName(member)) +
        '</strong></span><div class="actions">' + badge(session.present.includes(member) ? "Presente" : "Reservado") +
        (!session.cancelled ? button(session.present.includes(member) ? "Desmarcar presença" : "Marcar presença", "attendance", id + "/" + member) +
            button("Cancelar reserva", "class-remove", id + "/" + member, "danger") : "") + "</div></div>").join("");
    const waiting = session.wait.map((member) => '<div class="row-item"><span class="row-main">' + e(memberName(member)) +
        '</span>' + badge("Em espera") + "</div>").join("");
    const choices = memberChoices().filter(([member]) => !session.booked.includes(member) && !session.wait.includes(member));
    open(session.name,
        '<p><strong>' + e(formatDate(session.date)) + " · " + e(session.time) + " · " + e(session.room) + '</strong></p><br>' +
        '<h3>Inscritos</h3>' + (bookings || '<p class="hint">Sem reservas ativas.</p>') + '<br><h3>Lista de espera</h3>' +
        (waiting || '<p class="hint">Ninguém em espera.</p>') + '<br>' +
        (session.cancelled ? badge("Cancelada") :
            (choices.length ? form("class-book", id, selectField("Adicionar sócio", "member", choices), "Adicionar") : "") +
            '<br>' + button("Cancelar aula", "class-cancel", id, "danger")));
}

function searchDialog() {
    open("Pesquisar", '<div class="fields">' + textField("Módulo ou sócio", "query", "", "search", 'id="global-query" autocomplete="off" placeholder="Pesquisar…"') +
        '<div id="search-results"></div></div>');
    searchResults("");
    dialog.querySelector("#global-query").focus();
}

function searchResults(query) {
    const matching = (value) => value.toLocaleLowerCase("pt").includes(query.trim().toLocaleLowerCase("pt"));
    const modules = moduleLinks.filter(([, label]) => matching(label)).slice(0, 8).map(([route, label, symbol]) =>
        '<a href="#' + route + '" class="button secondary">' + icon(symbol) + e(label) + '</a>');
    const members = query.trim() ? local("members").filter((member) => matching(memberLabel(member))).map((member) =>
        button(memberLabel(member), "member-edit", member.id, "quiet", "people")) : [];
    dialog.querySelector("#search-results").innerHTML = '<div class="actions">' + [...modules, ...members].join("") + '</div>' +
        (!modules.length && !members.length ? '<p class="hint">Sem resultados.</p>' : "");
}

function downloadCsv(filename, rows) {
    const safeCell = (value) => {
        let cell = String(value ?? "");
        if (/^[=+@\-\t\r]/.test(cell)) cell = "'" + cell;
        return '"' + cell.replaceAll('"', '""') + '"';
    };
    const blob = new Blob(["\ufeff" + rows.map((row) => row.map(safeCell).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = Object.assign(document.createElement("a"), { href: url, download: filename });
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportReport(kind) {
    if (kind === "payments") {
        downloadCsv("pagamentos-demo.csv", [["Sócio", "Vencimento", "Valor", "Meio", "Estado", "Documento", "Nota de crédito"],
            ...dues().map((due) => [memberName(due.member), due.date, due.value, due.method, due.status, due.document, due.credit])]);
    } else {
        downloadCsv("indicadores-demo.csv", [["Indicador", "Valor"],
            ["Sócios ativos", local("members").filter((member) => member.status === "Ativo").length],
            ["Entradas", local("access").filter((entry) => entry.result === "Entrada").length],
            ["Reservas", local("classes").reduce((sum, session) => sum + (session.cancelled ? 0 : session.booked.length), 0)],
            ["Vendas", local("sales").reduce((sum, sale) => sum + sale.price * sale.quantity, 0)]]);
    }
    announce("Exportação CSV preparada.");
}

function updateUnit(value) {
    if (!units[value]) return;
    state.unit = value;
    filters.coachMember = "";
    filters.student = "";
    filters.studentSearch = "";
    filters.trainingPlan = "";
    filters.trainingTab = "Planos";
    filters.restUntil = 0;
    filters.member = "";
    filters.memberStatus = "Todos";
    filters.dueStatus = "Todos";
    filters.day = demoDay;
    save(state);
    render();
}

function changeAttendance(id, member, remove) {
    const session = scoped("classes", id);
    if (session.cancelled || !session.booked.includes(member)) throw new Error("Esta reserva já não está ativa.");
    if (remove) {
        const message = setBooking(session, member);
        commit(message, "Aulas");
    } else {
        const present = session.present.includes(member);
        session.present = present ? session.present.filter((person) => person !== member) : [...session.present, member];
        commit(present ? "Presença removida." : "Presença confirmada.", "Aulas");
    }
    manageClass(id);
}

function campaignAudience(campaign) {
    if (!state.settings.marketing) return 0;
    if (campaign.audience === "Quotas em atraso") return local("members").filter((member) => blocked(member.id)).length;
    if (campaign.audience === "Contactos comerciais") return local("leads").filter((lead) => lead.stage !== "Convertido").length;
    return local("members").filter((member) => member.status === "Ativo").length;
}

function rosterMember(id) {
    return requireItem(context().roster.find((member) => member.id === id));
}

// Questionários de anamnese
const questionnaireRecord = (id) => requireItem((state.questionnaires ?? []).find((entry) => entry.id === id && entry.unit === state.unit));

function templateChoices(role, member, checked) {
    const pending = new Set((state.questionnaires ?? []).filter((entry) => entry.member === member?.id && entry.status === "Pendente").map((entry) => entry.template));
    return '<fieldset class="field choice-field"><legend>Questionários a enviar para a app</legend><div class="template-list">' +
        sendable(role).map((model) => {
            const waiting = pending.has(model.id);
            return '<label class="template-option"><input type="checkbox" name="templates" value="' + e(model.id) + '"' +
                (waiting ? " disabled" : checked.includes(model.id) ? " checked" : "") + '><span><strong>' + e(model.title) + '</strong><small>' +
                e(waiting ? "Já está à espera de resposta." : model.summary) + '</small></span></label>';
        }).join("") + '</div></fieldset>';
}

function sendQuestionnaires(member, ids, sender, role) {
    state.questionnaires ??= [];
    const allowed = sendable(role).map((model) => model.id);
    const sent = [];
    for (const id of new Set(ids)) {
        if (!allowed.includes(id)) continue;
        if (state.questionnaires.some((entry) => entry.member === member.id && entry.template === id && entry.status === "Pendente")) continue;
        state.questionnaires.unshift({ id: uid(), unit: state.unit, member: member.id, template: id, status: "Pendente",
            sentBy: sender, sentAt: today(), answers: {}, risks: [] });
        sent.push(template(id).title);
    }
    if (sent.length) notify([member.id], sent.length === 1 ? "Tens um questionário novo para preencher: " + sent[0] + "." :
        "Tens " + sent.length + " questionários novos para preencher: " + sent.join(", ") + ".");
    return sent;
}

// Garante que quem abre o questionário o pode preencher ou ver.
function questionnaireAccess(record, mode) {
    const { role, route, member } = context();
    const model = requireItem(template(record.template));
    if (route.startsWith("app") && role === "member") {
        if (record.member !== member?.id) throw new Error("Este questionário pertence a outro sócio.");
        if (mode === "fill" && model.filledBy !== "member") throw new Error("Este questionário é preenchido pelo PT.");
        return { model, member };
    }
    const allowed = mode === "view" ? canSeeAnswers(role, model) : fillable(role).includes(model);
    if (!allowed) throw new Error(mode === "view" ? "As respostas só são visíveis para o PT e a nutricionista." : "Este questionário não é da tua área.");
    return { model, member: rosterMember(record.member) };
}

function questionnaireDialog(key, model, member, record) {
    const { role, route } = context();
    const memberApp = route.startsWith("app") && role === "member";
    const consent = state.healthConsent?.[member.id] ? "" :
        '<label class="consent"><input type="checkbox" name="consent" required><span>' + (memberApp ?
            "Autorizo o ginásio a guardar estas respostas sobre a minha saúde. Só o meu PT e a nutricionista as podem ver." :
            "O sócio autorizou o ginásio a guardar estes dados de saúde, visíveis só ao PT e à nutricionista.") + '</span></label>';
    open(model.title, '<p class="hint">' + e(memberLabel(member)) + (record ? " · enviado por " + e(record.sentBy) : "") + '</p>' +
        '<p class="hint">' + e(model.summary) + '</p>' + form("questionnaire", key, questionnaireFields(model, record?.answers) + consent,
            "Guardar respostas"));
}

function newsIndex(rail) {
    if (rail.scrollLeft > 0 && rail.scrollWidth - rail.clientWidth - rail.scrollLeft <= 2) return rail.children.length - 1;
    const first = rail.children[0]?.offsetLeft ?? 0;
    let closest = 0;
    let best = Infinity;
    Array.from(rail.children).forEach((card, index) => {
        const distance = Math.abs(card.offsetLeft - first - rail.scrollLeft);
        if (distance < best) {
            closest = index;
            best = distance;
        }
    });
    return closest;
}

function syncNewsRail(rail) {
    const index = newsIndex(rail);
    const group = rail.closest(".news-carousel");
    const position = group.querySelector("[data-news-position]");
    if (!position) return;
    const label = (index + 1) + " de " + rail.children.length;
    if (position.textContent !== label) position.textContent = label;
    group.querySelector('[data-id="-1"]').disabled = index === 0;
    group.querySelector('[data-id="1"]').disabled = index >= rail.children.length - 1;
}

function passCode(text) {
    const size = 25;
    let seed = 0;
    for (const char of text) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
    const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const finder = (x, y) => x < 7 && y < 7 || x > size - 8 && y < 7 || x < 7 && y > size - 8;
    const ring = (x, y) => { const d = Math.max(Math.abs(x % (size - 7) - 3), Math.abs(y % (size - 7) - 3)); return d === 3 || d <= 1; };
    let cells = "";
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const on = finder(x, y) ? ring(x < 7 ? x : x - (size - 7), y < 7 ? y : y - (size - 7)) : next() > .5;
        if (on) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    return '<svg class="pass-code" viewBox="-2 -2 ' + (size + 4) + " " + (size + 4) + '" role="img" aria-label="Código de entrada demonstrativo" shape-rendering="crispEdges">' +
        '<rect x="-2" y="-2" width="' + (size + 4) + '" height="' + (size + 4) + '" fill="#fff"/>' + cells + '</svg>';
}

function signIn(account) {
    if (!account) throw new Error("Conta não encontrada.");
    state.unit = account.unit;
    state.role = account.role;
    if (account.role === "member") (state.mobileMembers ??= {})[account.unit] = account.id;
    session = { id: account.id, role: account.role };
    writeSession(session);
    filters.student = "";
    filters.coachMember = "";
    filters.trainingPlan = "";
    filters.trainingTab = "Planos";
    recordAppLogin();
    save(state);
    location.hash = "app";
    render(true);
}

const importSample = "Nome;NIF;Email;Telemóvel;Plano;Chip;Data de nascimento\nPaulo Mendes;;paulo.mendes@exemplo.pt;913000222;Livre;;02/11/1985\nRita Lopes;;rita.lopes@exemplo.pt;914000333;Performance;;21/07/2004";

const actions = {
    "exercise-video"(name) {
        const video = exerciseVideos.find((entry) => entry.exercise === name);
        if (!video) return;
        open(video.title, '<video class="exercise-demo-video" controls playsinline preload="metadata" aria-label="Demonstração: ' +
            e(video.title) + '"><source src="' + e(video.url) + '" type="video/mp4">O navegador não conseguiu reproduzir o vídeo.</video>' +
            '<p class="hint video-source">Vídeo de <a href="https://github.com/namnq/workout-free-videos" target="_blank" rel="noopener noreferrer">Workout Free Videos</a> · CC0</p>' +
            '<a class="button secondary" href="' + e(video.url) + '" target="_blank" rel="noopener noreferrer">Abrir vídeo noutra janela</a>');
    },
    "news-step"(direction) {
        const rail = shell.querySelector("[data-news-rail]");
        if (!rail) return;
        const index = Math.max(0, Math.min(rail.children.length - 1, newsIndex(rail) + Number(direction)));
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        rail.scrollTo({ left: rail.children[index].offsetLeft - rail.children[0].offsetLeft, behavior: reduce ? "instant" : "smooth" });
    },
    "app-resume"(id) {
        visiblePlan(id);
        filters.trainingPlan = id;
        location.hash = "app-training";
    },
    "app-goal"() {
        const { member, role, route } = context();
        if (role !== "member" || route !== "app" || !member) return;
        open("Meta de treino", form("app-goal", member.id,
            selectField("Treinos por semana", "goal", ["1", "2", "3", "4", "5", "6", "7"], state.weeklyGoals?.[member.id] ?? 3),
            "Guardar meta"));
    },
    "student-open"(id) {
        const member = rosterMember(id);
        filters.student = member.id;
        filters.coachMember = member.id;
        render(true);
    },
    "student-back"() {
        filters.student = "";
        render(true);
    },
    "student-training"(id) {
        filters.coachMember = rosterMember(id).id;
        filters.trainingPlan = "";
        filters.trainingTab = "Planos";
        location.hash = context().route === "app-students" ? "app-training" : "training";
    },
    "student-note"(id) {
        const member = rosterMember(id);
        open("Nota de acompanhamento", form("student-note", id,
            '<p class="hint">' + e(memberLabel(member)) + '</p>' + memo("Nota", "text"), "Guardar nota"));
    },
    "student-add"() {
        const { role, roster } = context();
        if (role !== "trainer") throw new Error("Só o PT pode adicionar alunos à sua lista.");
        const candidates = local("members").filter((member) => member.status !== "Cancelado" && !roster.includes(member));
        if (!candidates.length) throw new Error("Todos os sócios desta unidade já são teus alunos.");
        open("Adicionar aluno", form("student-add", "", '<p class="hint">Escolhe o sócio e os questionários que ele recebe na app.</p>' +
            selectField("Sócio", "member", candidates.map((member) => [member.id, memberLabel(member)])) +
            templateChoices(role, null, defaults.trainer), "Adicionar aluno"));
    },
    "questionnaire-send"(id) {
        const { role } = context();
        const member = rosterMember(id);
        open("Enviar questionários", form("questionnaire-send", member.id, '<p class="hint">' + e(memberLabel(member)) +
            ' · recebe um aviso na app e responde no telemóvel.</p>' + templateChoices(role, member, []), "Enviar"));
    },
    "questionnaire-new"(id) {
        const { role } = context();
        const member = rosterMember(id);
        const models = fillable(role);
        if (!models.length) throw new Error("A gestão não preenche questionários de saúde.");
        open("Preencher agora", '<p class="hint">' + e(memberLabel(member)) + ' · por exemplo numa sessão, com o aluno ao lado.</p>' +
            '<div class="template-list">' + models.map((model) =>
                '<button type="button" class="template-option" data-action="questionnaire-start" data-id="' + e(member.id + "/" + model.id) + '">' +
                '<span><strong>' + e(model.title) + '</strong><small>' + e(model.summary) + '</small></span>' + icon("right", 15) + '</button>').join("") + '</div>');
    },
    "questionnaire-start"(key) {
        const [memberId, templateId] = key.split("/");
        const member = rosterMember(memberId);
        const model = requireItem(fillable(context().role).find((entry) => entry.id === templateId));
        questionnaireDialog("new/" + member.id + "/" + model.id, model, member, null);
    },
    "questionnaire-fill"(id) {
        const record = questionnaireRecord(id);
        if (record.status !== "Pendente") throw new Error("Este questionário já foi respondido.");
        const { model, member } = questionnaireAccess(record, "fill");
        questionnaireDialog(record.id, model, member, record);
    },
    "questionnaire-view"(id) {
        const record = questionnaireRecord(id);
        const { model, member } = questionnaireAccess(record, "view");
        open(model.title, '<p class="hint">' + e(memberLabel(member)) + ' · respondido a ' + e(formatDate(record.answeredAt)) +
            ' por ' + e(record.filledBy) + '</p>' + (record.risks?.length ? '<div class="callout warning">' + record.risks.length +
            (record.risks.length === 1 ? ' resposta a rever com o aluno.' : ' respostas a rever com o aluno.') + '</div>' : '') +
            '<div class="answers-view">' + questionnaireAnswers(model, record) + '</div><div class="actions dialog-actions">' + button("Fechar", "dialog-close") + '</div>');
    },
    "dialog-close": () => dialog.close(),
    search: searchDialog,
    menu() {
        const expanded = shell.querySelector("#sidebar").classList.toggle("open");
        shell.querySelector('[data-action="menu"]').setAttribute("aria-expanded", expanded);
    },
    unit: updateUnit,
    day(id) { filters.day = id; render(); },
    "member-edit": memberEdit,
    "member-import"() {
        open("Importar sócios", form("member-import", "", '<p class="hint">Cola linhas de um CSV exportado do programa antigo (Nome;NIF;Email;Telemóvel;Plano;Chip;Data de nascimento) ou escolhe o ficheiro. Demonstração: os sócios ficam só neste navegador.</p>' +
            '<label class="field"><span>Ficheiro CSV</span><input type="file" name="file" accept=".csv,text/csv"></label>' +
            '<label class="field"><span>Ou cola o conteúdo</span><textarea name="csv" rows="6">' + e(importSample) + '</textarea></label>', "Importar"));
    },
    scan(id) { scan(scoped("members", id).chip, id); },
    "profile-edit"() {
        const { profile, route } = context();
        const person = requireItem(profile);
        open("Editar perfil", form("profile", person.id,
            (route.startsWith("app") && state.role === "member" ? '<p class="hint">' + e(memberLabel(person)) + '</p>' : "") +
            textField("Nome", "name", person.name) + textField("E-mail", "email", person.email, "email") +
            phoneField(person.phone), "Guardar perfil"));
    },
    "news-edit"(id) {
        const post = id ? scoped("news", id) : null;
        open(post ? "Editar publicação" : "Nova publicação", form("news", id,
            textField("Título", "title", post?.title) +
            selectField("Categoria", "category", ["Aulas", "Instalações", "Bem-estar", "Avisos", "Eventos"], post?.category) +
            memo("Texto da novidade", "content", post?.content) +
            field(post ? "Substituir imagem" : "Imagem", '<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"' +
                (post ? "" : " required") + '>') +
            textField("Descrição da imagem", "alt", post?.alt, "text", "maxlength=90") +
            selectField("Visibilidade", "status", ["Rascunho", "Publicado"], post?.status), "Guardar publicação"));
    },
    "news-visibility"(id) {
        const post = scoped("news", id);
        const publishing = post.status !== "Publicado";
        post.status = publishing ? "Publicado" : "Rascunho";
        if (publishing) post.published = auditTime();
        commit(publishing ? "Novidade publicada · " + post.title : "Novidade retirada da app · " + post.title, "Novidades");
    },

    visitor() {
        open("Passe de visitante", form("visitor", "", textField("Nome do visitante", "name"), "Registar visita"));
    },
    pass(id) {
        const member = scoped("members", id);
        const inside = state.inside[state.unit].includes(member.id);
        open(inside ? "Estás dentro do ginásio" : "Entrar no ginásio", '<div class="gate-pass"><p class="overline">' + e(units[state.unit].name) + '</p><strong>' + e(memberLabel(member)) +
            '</strong>' + (inside ? '<p>' + badge("Dentro") + '</p>' : passCode(member.chip)) + '<p class="chip">' + e(member.chip) + '</p>' +
            '<p class="hint">' + (inside ? "A tua entrada já está registada. Quando saíres, encosta o telemóvel ao leitor para registares a saída." :
                "Encosta o telemóvel ao leitor (NFC) ou mostra o QR code. Não precisas de chip. Demonstração: usa os botões para simular.") +
            '</p></div><br><div class="actions">' + button(inside ? "Registar saída (NFC)" : "Encostar (NFC)", "pass-scan", id + "/NFC", "primary", "door") +
            button(inside ? "Registar saída (QR)" : "Ler QR code", "pass-scan", id + "/QR", "secondary") + '</div>');
    },
    brand(value) {
        if (state.role !== "manager" || !Object.hasOwn(brandHues, value)) return;
        state.settings.brand = value;
        syncBrand();
        commit("Cor principal alterada para " + brandHues[value][0].toLocaleLowerCase("pt") + ".", "Definições");
    },
    theme(value) {
        if (!["light", "dark", "system"].includes(value)) return;
        theme = value;
        try { localStorage.setItem(themeKey, value); } catch { /* fica só nesta sessão */ }
        applyTheme();
        render();
    },
    logout() {
        session = null;
        writeSession(null);
        loggedProfile = undefined;
        if (dialog.open) dialog.close();
        location.hash = "app";
        render(true);
    },
    "demo-login"(id) {
        signIn(demoAccounts().find((account) => account.id === id));
    },
    "pass-scan"(value) {
        const [id, method = "NFC"] = value.split("/");
        dialog.close();
        scan(scoped("members", id).chip, id);
        const event = local("access")[0];
        const ok = event.result !== "Recusada";
        open(!ok ? "Entrada recusada" : event.result === "Saída" ? "Saída registada" : "Porta desbloqueada", '<div class="entry-result ' + (ok ? "" : "blocked") + '"><strong>' +
            e(event.result + " · " + memberName(id)) + '</strong><p>' + e(event.reason + " · via " + method) + '</p></div>');
    },
    "new-due"() {
        open("Nova quota", form("due", "", selectField("Sócio", "member", memberChoices()) +
            textField("Valor em euros", "value", "", "number", 'required min=".01" max="2000" step=".01"') +
            textField("Vencimento", "date", demoDay, "date", "required") + selectField("Meio", "method", paymentMethods)));
    },
    pay(id) {
        const due = requireItem(dues().find((item) => item.id === id));
        if (!["Pendente", "Falhado"].includes(due.status)) throw new Error("A quota já foi processada.");
        open("Regularizar quota", form("pay", id,
            '<div class="callout">' + e(memberName(due.member)) + ' · <strong>' + money(due.value) + '</strong></div>' +
            selectField("Meio de pagamento", "method", paymentMethods, due.method), "Confirmar pagamento simulado"));
    },
    "fail-due"(id) {
        const due = requireItem(dues().find((item) => item.id === id));
        if (due.status !== "Pendente") throw new Error("A quota já foi processada.");
        due.status = "Falhado";
        commit("Falha de cobrança · " + memberName(due.member), "Pagamentos");
    },
    document(id) {
        const due = requireItem(dues().find((item) => item.id === id));
        open(due.credit ?? due.document ?? "Documento", '<p class="callout">Documento fictício · sem validade fiscal</p><br>' +
            '<p><strong>' + e(memberName(due.member)) + '</strong></p><p>Quota de ' + e(formatDate(due.date)) +
            '</p><p><strong>' + money(due.value) + '</strong> · ' + e(due.method) + '</p>' +
            (due.credit ? '<p>Documento de origem: ' + e(due.document) + '</p>' : ""));
    },
    refund(id) {
        open("Devolver pagamento", form("refund", id,
            '<p>A devolução regista uma nota de crédito na demonstração.</p>', "Confirmar devolução"));
    },
    "class-edit"(id) {
        const session = id ? scoped("classes", id) : null;
        open(session ? "Editar aula" : "Nova aula", form("class", id,
            textField("Nome da aula", "name", session?.name) +
            textField("Data", "date", session?.date ?? filters.day, "date", "required") +
            textField("Hora", "time", session?.time ?? "18:00", "time", "required") +
            selectField("Professor", "instructor", local("staff").filter((entry) => /Professor/.test(entry.role)).map((entry) => entry.name), session?.instructor) +
            textField("Sala ou zona", "room", session?.room ?? "Estúdio 01") +
            selectField("Modalidade", "type", ["Pilates", "Cardio", "Força", "Mobilidade", "Workshop"], session?.type) +
            textField("Lotação", "limit", session?.limit ?? 12, "number", "required min=1 max=100")));
    },
    "manage-class": manageClass,
    "class-cancel"(id) {
        open("Cancelar aula", form("class-cancel", id, '<p>Liberta os lugares e as inscrições da lista de espera.</p>', "Confirmar cancelamento"));
    },
    "class-remove"(key) { changeAttendance(...key.split("/"), true); },
    attendance(key) { changeAttendance(...key.split("/"), false); },
    "self-book"(id) {
        const member = requireItem(context().member);
        const session = scoped("classes", id);
        const existing = session.booked.includes(member.id) || session.wait.includes(member.id);
        if (!existing && member.status !== "Ativo") throw new Error("A adesão não permite novas reservas.");
        commit(setBooking(session, member.id), "Aulas");
    },
    "lead-edit"(id) {
        const lead = id ? scoped("leads", id) : null;
        open(lead ? "Editar contacto" : "Novo contacto", form("lead", id,
            textField("Nome", "name", lead?.name) + textField("E-mail", "email", lead?.email, "email") +
            selectField("Origem", "source", ["Website", "Indicação", "Balcão", "Campanha"], lead?.source) +
            (lead?.stage === "Convertido" ? "" : selectField("Fase", "stage", stages.slice(0, -1), lead?.stage))));
    },
    "lead-advance"(id) {
        const lead = scoped("leads", id);
        if (lead.stage === "Proposta") return memberEdit("", lead);
        if (lead.stage === "Convertido") throw new Error("Este contacto já foi convertido.");
        lead.stage = stages[stages.indexOf(lead.stage) + 1];
        commit(lead.name + " · " + lead.stage, "CRM");
    },
    "campaign-edit"(id) {
        const campaign = id ? scoped("campaigns", id) : null;
        open(campaign ? "Editar campanha" : "Nova campanha", form("campaign", id,
            textField("Nome", "title", campaign?.title) +
            selectField("Segmento", "audience", ["Sócios ativos", "Quotas em atraso", "Contactos comerciais"], campaign?.audience) +
            selectField("Canal", "channel", ["E-mail", "SMS", "Notificação na app"], campaign?.channel) +
            memo("Mensagem", "content", campaign?.content)));
    },
    "campaign-send"(id) {
        const campaign = scoped("campaigns", id);
        open("Pré-visualizar envio", form("campaign-send", id,
            '<div class="callout"><strong>' + e(campaign.title) + '</strong><p>' + e(campaign.content) + '</p></div><p>' +
            campaignAudience(campaign) + ' destinatários de exemplo · ' + e(campaign.channel) + '</p>', "Simular envio"));
    },
    "product-edit"(id) {
        const product = id ? scoped("products", id) : null;
        open(product ? "Editar artigo" : "Novo artigo", form("product", id, textField("Nome", "name", product?.name) +
            textField("Preço em euros", "price", product?.price ?? "", "number", 'required min=".01" step=".01" max="9999"') +
            textField("Stock", "stock", product?.stock ?? 0, "number", "required min=0 max=10000")));
    },
    sale(id) {
        const product = scoped("products", id);
        if (!product.stock) throw new Error("Este artigo está esgotado.");
        open("Vender " + product.name, form("sale", id, '<p>' + money(product.price) + ' por unidade</p>' +
            textField("Quantidade", "quantity", 1, "number", "required min=1 max=" + product.stock) +
            selectField("Pagamento", "method", ["Numerário", "Cartão", "MB WAY"]), "Registar venda"));
    },
    "close-till"() {
        const total = local("sales").reduce((sum, sale) => sum + sale.price * sale.quantity, 0);
        const cash = local("sales").filter((sale) => sale.method === "Numerário").reduce((sum, sale) => sum + sale.price * sale.quantity, 0);
        open("Fecho de caixa", form("close-till", "",
            '<p>Total de vendas: <strong>' + money(total) + '</strong></p><p>Numerário esperado: <strong>' + money(cash) + '</strong></p>' +
            textField("Numerário contado", "count", cash, "number", 'required min=0 max=99999 step=".01"'), "Registar fecho simulado"));
    },
    "staff-edit"(id) {
        const person = id ? scoped("staff", id) : null;
        open(person ? "Editar colaborador" : "Novo colaborador", form("staff", id, textField("Nome", "name", person?.name) +
            selectField("Perfil", "role", ["Gestora", "Receção", "Professor / PT", "Professora", "Nutricionista"], person?.role) +
            textField("Turno", "shift", person?.shift ?? "09:00 – 17:00")));
    },
    appointment() {
        const { route, member, subject } = context();
        const mobileMember = route.startsWith("app") && state.role === "member";
        const selected = mobileMember ? requireItem(member) : subject;
        open("Marcar sessão", form("appointment", "",
            (mobileMember ? '<input type="hidden" name="member" value="' + e(selected.id) + '">' :
                selectField("Sócio", "member", memberChoices(), selected?.id)) +
            selectField("Serviço", "type", ["Treino pessoal", "Nutrição"], state.role === "nutritionist" && route.startsWith("app") ? "Nutrição" : "") +
            textField("Data", "date", demoDay, "date", 'required min="' + demoDay + '"') +
            textField("Hora", "time", "16:00", "time", "required")));
    },
    "appointment-cancel"(id) {
        const entry = scoped("appointments", id);
        entry.status = "Cancelada";
        commit("Marcação cancelada · " + entry.type, "Agenda");
    },
    "appointment-complete"(id) {
        const entry = scoped("appointments", id);
        entry.status = "Realizada";
        commit("Marcação concluída · " + entry.type, "Agenda");
    },
    "training-tab"(tab) {
        if (!["Planos", "Histórico", "Progresso", "Vídeos"].includes(tab)) return;
        filters.trainingTab = tab;
        render();
    },
    "training-open"(id) {
        visiblePlan(id);
        filters.trainingPlan = id;
        render();
        window.scrollTo(0, 0);
    },
    "training-back"() {
        filters.trainingPlan = "";
        render();
        window.scrollTo(0, 0);
    },
    "training-edit"(id) {
        const plan = id ? editablePlan(id) : null;
        const subject = requireItem(workoutMember());
        open(plan ? "Editar plano de treino" : "Novo plano de treino", form("training", id,
            (isMemberApp() ? '<p class="hint">' + e(memberLabel(subject)) + '</p>' :
                selectField("Sócio", "member", context().roster.map((member) => [member.id, memberLabel(member)]), subject.id)) +
            textField("Nome do plano", "name", plan?.name) +
            selectField("Objetivo", "category", workoutCategories, plan?.category) +
            wheel("Duração em minutos", "minutes", 5, 240, plan?.minutes ?? 40) +
            textField("Foco ou fase do treino", "focus", plan?.focus ?? "", "text", "maxlength=90")));
    },
    "training-copy"(id) {
        const original = visiblePlan(id);
        const plan = write("training", "", { ...original, id: uid(), name: original.name + " (cópia)", owner: "member",
            exercises: original.exercises.map((exercise) => ({ ...exercise, id: uid() })) });
        filters.trainingPlan = plan.id;
        filters.trainingTab = "Planos";
        commit("Rotina pessoal criada · " + plan.name, "Treino");
    },
    "training-exercise"(key) {
        const [id, exerciseId] = key.split("/");
        const plan = editablePlan(id);
        const exercise = plan.exercises.find((entry) => entry.id === exerciseId);
        open(exercise ? "Editar exercício" : "Adicionar exercício", form("exercise", key,
            selectField("Exercício", "name", exercises, exercise?.name) +
            '<div class="wheel-grid exercise-wheels">' + wheel("Séries", "sets", 1, 20, exercise?.sets ?? 3) +
                wheel("Repetições", "reps", 1, 500, exercise?.reps ?? 10) +
                loadWheels(exercise?.load ?? 0) +
                wheel("Descanso, segundos", "rest", 0, 600, exercise?.rest ?? 90) + '</div>' +
            selectField("Alternativa", "alternative", [["", "Sem alternativa"], ...exercises], exercise?.alternative) +
            memo("Instruções técnicas", "notes", exercise?.notes)));
    },
    "training-delete-exercise"(key) {
        const [id, exerciseId] = key.split("/");
        const plan = editablePlan(id);
        const exercise = requireItem(plan.exercises.find((entry) => entry.id === exerciseId));
        open("Remover exercício", form("exercise-delete", key,
            "<p>Remover " + e(exercise.name) + " do plano? As sessões anteriores mantêm o registo.</p>", "Remover exercício"));
    },
    "training-start"(id) {
        const plan = visiblePlan(id);
        if (!plan.exercises.length) throw new Error("Adiciona pelo menos um exercício ao plano.");
        if (activeWorkout(state, plan.member)) throw new Error("Termina o treino que está em curso primeiro.");
        write("workoutSessions", "", { member: plan.member, plan: plan.id, title: plan.name,
            date: today(), completed: false, substitutions: {} });
        filters.restUntil = 0;
        commit("Treino iniciado · " + plan.name, "Treino");
    },
    "training-log"(key) {
        const { exercise, session, plan } = liveExercise(key);
        const name = displayExercise(session, exercise);
        const current = sessionSets(state, session, exercise.id);
        const previous = current.find((entry) => entry.type !== "Aquecimento") ?? lastSet(state, plan.member, name, session.id);
        const load = previous?.load ?? exercise.load;
        open("Registar série · " + name, form("set", key,
            '<p class="hint">' + e(memberName(plan.member)) + ' · ' + (current.length + 1) + '.ª série</p>' +
            '<p class="workout-previous">' + (previous ? 'Último registo · ' + previous.reps + ' rep. × ' + number(load) + ' kg' :
                'Objetivo · ' + exercise.reps + ' rep. × ' + number(load) + ' kg') + '</p>' +
            '<div class="wheel-grid">' + wheel("Repetições", "reps", 1, 500, previous?.reps ?? exercise.reps) +
                loadWheels(load) + '</div>' +
            '<p class="hint">Toca no número e desliza a roda para escolher o valor.</p>' +
            selectField("Tipo de série", "type", seriesTypes) +
            selectField("Esforço (RPE), opcional", "rpe", [["", "Sem registo"], ...Array.from({ length: 10 }, (_, index) => String(index + 1))]),
            "Guardar série"));
    },
    "training-swap"(key) {
        const { exercise, session } = liveExercise(key);
        if (!exercise.alternative) return;
        if (sessionSets(state, session, exercise.id).length) throw new Error("Remove as séries deste exercício antes de o trocar.");
        session.substitutions ??= {};
        if (session.substitutions[exercise.id]) delete session.substitutions[exercise.id];
        else session.substitutions[exercise.id] = exercise.alternative;
        commit("Exercício atualizado · " + displayExercise(session, exercise), "Treino");
    },
    "training-remove-set"(id) {
        const entry = requireItem(lookup("sets", id));
        const active = activeWorkout(state, workoutMember()?.id);
        if (entry.session !== active?.id) throw new Error("Só podes alterar séries durante o treino.");
        state.sets = state.sets.filter((item) => item.id !== id);
        commit("Série removida.", "Treino");
    },
    "training-skip-rest"() {
        filters.restUntil = 0;
        render();
    },
    "training-finish"(id) {
        const plan = visiblePlan(id);
        const active = activeWorkout(state, plan.member);
        if (active?.plan !== id) throw new Error("Este treino já não está em curso.");
        const logs = sessionSets(state, active);
        open("Terminar treino", form("training-finish", id,
            '<p><strong>' + logs.length + ' séries registadas</strong> · ' + number(workoutVolume(logs)) +
            ' kg de volume</p>' + (logs.length ? '' : '<p class="hint">Esta sessão está vazia. Terminar vai descartá-la.</p>'), "Terminar treino"));
    },
    "training-history"(id) {
        const session = requireItem(lookup("workoutSessions", id));
        const ctx = context();
        const selected = ["students", "app-students"].includes(ctx.route) ? ctx.filters.student : workoutMember()?.id;
        if (session.member !== selected || !session.completed) throw new Error("Esta sessão não está disponível.");
        const rows = sessionSets(state, session).slice().reverse().map((entry) =>
            '<div class="row-item"><div class="row-main"><strong>' + e(entry.exercise) + '</strong><small>' +
            e(entry.type) + ' · ' + entry.reps + ' rep. × ' + number(entry.load) + ' kg</small></div>' +
            (entry.rpe ? badge("RPE " + entry.rpe) : "") + '</div>').join("");
        open(session.title, '<p class="hint">' + e(memberName(session.member)) + ' · ' + e(formatDate(session.date)) + '</p>' + rows);
    },
    "meal-edit"(id) {
        const meal = lookup("nutrition", id);
        const selected = requireItem(context().subject);
        open(meal ? "Editar refeição prescrita" : "Adicionar refeição ao plano", form("meal", id,
            selectField("Sócio", "member", memberChoices(), meal?.member ?? selected.id) +
            selectField("Refeição", "meal", meals, meal?.meal) + textField("Descrição", "food", meal?.food) +
            memo("Alternativas e notas", "notes", meal?.notes)));
    },
    weight() {
        const { route, member, subject } = context();
        const target = requireItem(route.startsWith("app") && state.role === "member" ? member : subject);
        open("Registar peso", form("weight", target.id,
            textField("Data", "date", demoDay, "date", "required") +
            textField("Peso em kg", "weight", "", "number", 'required min=15 max=500 step=".1"'), "Guardar peso"));
    },
    diary() {
        const member = requireItem(context().member);
        open("Registar refeição", form("diary", member.id, selectField("Refeição", "meal", meals) +
            textField("O que comeste?", "food") + textField("Data", "date", demoDay, "date", "required")));
    },
    export: exportReport,
    offline() {
        state.settings.offline = !state.settings.offline;
        commit("Leitor · modo " + (state.settings.offline ? "offline simulado" : "online"), "Acesso");
    },
    marketing() {
        state.settings.marketing = !state.settings.marketing;
        commit("Simulação de campanhas " + (state.settings.marketing ? "ativa" : "pausada"), "Campanhas");
    },
    reset() {
        open("Repor a demonstração", form("reset", "", '<p>Os registos criados neste navegador serão substituídos pelos dados iniciais.</p>', "Repor dados iniciais"));
    },
};

function write(collection, id, fields) {
    if (id) return Object.assign(requireItem(lookup(collection, id)), fields);
    const entry = { id: uid(), ...fields };
    state[collection].unshift(entry);
    return entry;
}

function readNumber(value, min, max) {
    const parsed = Number(value);
    if (!value || !Number.isFinite(parsed) || parsed < min || parsed > max) {
        throw new Error("Verifica os valores numéricos.");
    }
    return parsed;
}

function required(value) {
    if (!value) throw new Error("Preenche todos os campos obrigatórios.");
    return value;
}

function today() {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
}

const isMemberApp = () => context().route.startsWith("app") && state.role === "member";
const workoutMember = () => isMemberApp() ? context().member : context().subject;

function visiblePlan(id) {
    const plan = requireItem(lookup("training", id));
    if (plan.member !== workoutMember()?.id) throw new Error("Este plano pertence a outro sócio.");
    return plan;
}

function editablePlan(id) {
    const plan = visiblePlan(id);
    if (isMemberApp() && plan.owner !== "member") throw new Error("Duplica o plano para o adaptares à tua rotina.");
    if (activeWorkout(state, plan.member)?.plan === plan.id) throw new Error("Termina o treino antes de editar o plano.");
    return plan;
}

function liveExercise(key) {
    const [id, exerciseId] = key.split("/");
    const plan = visiblePlan(id);
    const exercise = requireItem(plan.exercises.find((entry) => entry.id === exerciseId));
    const session = activeWorkout(state, plan.member);
    if (session?.plan !== id) throw new Error("Inicia este treino para registar séries.");
    return { plan, exercise, session };
}

function wheel(label, key, min, max, initial, display = String) {
    const value = Math.max(min, Math.min(max, initial));
    const identifier = "wheel-" + key + "-";
    const choices = Array.from({ length: max - min + 1 }, (_, index) => {
        const option = min + index;
        return '<button type="button" role="option" tabindex="-1" id="' + identifier + index +
            '" aria-selected="' + (option === value) + '" data-wheel-option="' + index + '">' + e(display(option)) + '</button>';
    }).join("");
    return '<div class="wheel-field"><span id="label-' + key + '">' + e(label) + '</span>' +
        '<input type="hidden" name="' + key + '" value="' + value + '">' +
        '<button type="button" class="button secondary wheel-trigger" data-wheel-toggle aria-expanded="false" aria-controls="picker-' + key +
        '" aria-labelledby="label-' + key + ' value-' + key + '"><strong id="value-' + key + '" data-wheel-display>' + e(display(value)) +
        '</strong><span aria-hidden="true">⌄</span></button>' +
        '<div class="wheel-popover" id="picker-' + key + '" hidden><div class="wheel-frame"><div class="wheel" tabindex="0" role="listbox" aria-labelledby="label-' + key +
        '" aria-activedescendant="' + identifier + (value - min) + '" data-wheel-min="' + min +
        '" data-wheel-index="' + (value - min) + '">' + choices + '</div></div>' +
        '<button type="button" class="button quiet" data-wheel-toggle>Concluir</button></div></div>';
}

function selectWheel(wheel, index, scroll = false) {
    const target = Math.max(0, Math.min(wheel.children.length - 1, index));
    const item = wheel.children[target];
    wheel.querySelector('[aria-selected="true"]')?.setAttribute("aria-selected", "false");
    item.setAttribute("aria-selected", "true");
    wheel.setAttribute("aria-activedescendant", item.id);
    wheel.dataset.wheelIndex = String(target);
    const field = wheel.closest(".wheel-field");
    field.querySelector("input").value = String(Number(wheel.dataset.wheelMin) + target);
    field.querySelector("[data-wheel-display]").textContent = item.textContent;
    if (scroll) wheel.scrollTop = target * item.offsetHeight;
}

function toggleWheel(field) {
    const popover = field.querySelector(".wheel-popover");
    const trigger = field.querySelector(".wheel-trigger");
    const opening = popover.hidden;
    for (const expanded of dialog.querySelectorAll('.wheel-trigger[aria-expanded="true"]')) {
        expanded.setAttribute("aria-expanded", "false");
        expanded.closest(".wheel-field").querySelector(".wheel-popover").hidden = true;
    }
    if (!opening) {
        trigger.focus({ preventScroll: true });
        return;
    }
    popover.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    const wheel = popover.querySelector(".wheel");
    selectWheel(wheel, Number(wheel.dataset.wheelIndex), true);
    wheel.focus({ preventScroll: true });
}

function loadWheels(load) {
    const quarters = Math.round(load * 4);
    return wheel("Carga, kg", "kg", 0, 500, Math.floor(quarters / 4)) +
        wheel("Fração de kg", "fraction", 0, 3, quarters % 4, (value) => number(value / 4));
}

function selectedLoad(data) {
    const load = readNumber(data.kg, 0, 500) + readNumber(data.fraction, 0, 3) / 4;
    if (load > 500) throw new Error("A carga máxima é 500 kg.");
    return load;
}

function tickRest() {
    const timer = shell.querySelector("[data-rest-timer]");
    if (!timer) return;
    const remaining = Math.max(0, Math.ceil((filters.restUntil - Date.now()) / 1000));
    timer.textContent = remaining ? "Descanso " + Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0") : "Descanso concluído";
}

function phoneNumber(value) {
    const phone = required(value);
    if (!/^\+?\d{9,15}$/.test(phone.replace(/[\s()-]/g, ""))) throw new Error("Indica um número de telemóvel válido.");
    return phone;
}

function uniqueContact(people, id, email) {
    if (people.some((person) => person.id !== id && person.email.toLowerCase() === email.toLowerCase())) {
        throw new Error("Já existe uma ficha com este e-mail na unidade.");
    }
}

function renameProfessional(previous, next) {
    if (previous === next) return;
    for (const entry of local("classes")) {
        if (entry.instructor === previous) entry.instructor = next;
    }
    for (const entry of local("appointments")) {
        if (entry.professional === previous) entry.professional = next;
    }
    for (const entry of state.coaching ?? []) {
        if (entry.unit === state.unit && entry.trainer === previous) entry.trainer = next;
    }
}

async function encodeNewsImage(file) {
    if (!file?.size) return "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
        throw new Error("Escolhe uma imagem JPG, PNG ou WebP até 5 MB.");
    }
    const source = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = source;
        try {
            await image.decode();
        } catch {
            throw new Error("Não foi possível abrir esta imagem.");
        }
        const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", .82);
    } finally {
        URL.revokeObjectURL(source);
    }
}

const submissions = {
    login(_, data) {
        const account = demoAccounts().find((entry) => entry.email === (data.email ?? "").toLowerCase());
        if (!account || data.password !== demoPassword) throw new Error("Email ou palavra-passe incorretos.");
        signIn(account);
    },
    "app-goal"(id, data) {
        const { member, role, route } = context();
        if (role !== "member" || route !== "app" || member?.id !== id) throw new Error("Esta meta não pertence ao perfil atual.");
        if (!/^[1-7]$/.test(data.goal)) throw new Error("Escolhe entre um e sete treinos.");
        state.weeklyGoals ??= {};
        state.weeklyGoals[id] = Number(data.goal);
        return ["Meta de treino atualizada.", "Treino"];
    },
    "student-add"(_, data, fields) {
        const { role, profile } = context();
        if (role !== "trainer" || !profile) throw new Error("Só o PT pode adicionar alunos à sua lista.");
        const member = scoped("members", data.member);
        state.coaching ??= [];
        if (!state.coaching.some((entry) => entry.unit === state.unit && entry.trainer === profile.name && entry.member === member.id)) {
            state.coaching.push({ id: uid(), unit: state.unit, trainer: profile.name, member: member.id, since: today() });
        }
        const sent = sendQuestionnaires(member, fields.getAll("templates").map(String), profile.name, role);
        return [memberLabel(member) + " · aluno adicionado" + (sent.length ? " · " + sent.length +
            (sent.length === 1 ? " questionário enviado" : " questionários enviados") : ""), "Alunos"];
    },
    "questionnaire-send"(id, _, fields) {
        const { role, profile } = context();
        const member = rosterMember(id);
        const ids = fields.getAll("templates").map(String);
        if (!ids.length) throw new Error("Escolhe pelo menos um questionário.");
        const sent = sendQuestionnaires(member, ids, profile?.name ?? "Gestão", role);
        if (!sent.length) throw new Error("Esses questionários já estão à espera de resposta.");
        return [(sent.length === 1 ? sent[0] + " enviado" : sent.length + " questionários enviados") + " · " + memberName(member.id), "Questionários"];
    },
    questionnaire(key, data, fields) {
        const { profile } = context();
        let record = null;
        let model;
        let member;
        if (key.startsWith("new/")) {
            const [, memberId, templateId] = key.split("/");
            member = rosterMember(memberId);
            model = requireItem(fillable(context().role).find((entry) => entry.id === templateId));
        } else {
            record = questionnaireRecord(key);
            if (record.status !== "Pendente") throw new Error("Este questionário já foi respondido.");
            ({ model, member } = questionnaireAccess(record, "fill"));
        }
        if (!state.healthConsent?.[member.id] && data.consent !== "on") throw new Error("Falta a autorização para guardar dados de saúde.");
        const { answers, risks } = readAnswers(model, fields);
        state.healthConsent ??= {};
        state.healthConsent[member.id] ??= today();
        const filledBy = profile?.name ?? memberName(member.id);
        const values = { status: "Respondido", answeredAt: today(), filledBy, answers, risks };
        if (record) Object.assign(record, values);
        else {
            state.questionnaires ??= [];
            state.questionnaires.unshift({ id: uid(), unit: state.unit, member: member.id, template: model.id,
                sentBy: filledBy, sentAt: today(), ...values });
        }
        if (model.id !== "triagem" && typeof answers.weight === "number") {
            write("measurements", "", { member: member.id, date: today(), weight: answers.weight, source: model.title });
        }
        return [model.title + " · respostas guardadas" + (risks.length ? " · " + risks.length + " a rever" : ""), "Questionários"];
    },
    "student-note"(id, data) {
        const member = rosterMember(id);
        state.studentNotes ??= [];
        write("studentNotes", "", { member: member.id, text: required(data.text),
            author: context().profile?.name ?? "Gestão", date: today() });
        return ["Nota guardada · " + memberName(member.id), "Alunos"];
    },
    profile(id, data) {
        const { profile, route } = context();
        if (profile?.id !== id) throw new Error("Muda para a conta que queres editar.");
        const name = required(data.name);
        const email = required(data.email);
        const phone = phoneNumber(data.phone);
        const kind = route.startsWith("app") && state.role === "member" ? "members" : "staff";
        uniqueContact(local(kind), id, email);
        if (kind === "staff") renameProfessional(profile.name, name);
        Object.assign(profile, { name, email, phone });
        return ["Perfil atualizado · " + (kind === "members" ? memberLabel(profile) : profile.name), "Perfil"];
    },
    async news(id, data, fields) {
        const unit = state.unit;
        const previous = id ? scoped("news", id) : null;
        const title = required(data.title);
        const content = required(data.content);
        const photo = await encodeNewsImage(fields.get("photo")) || previous?.photo;
        if (!photo) throw new Error("Adiciona uma imagem à novidade.");
        if (state.unit !== unit || (id && lookup("news", id) !== previous)) throw new Error("A publicação foi alterada. Volta a abri-la.");
        const published = data.status === "Publicado" ? (previous?.published ?? auditTime()) : null;
        const entry = { id: id || uid(), unit, title, content, photo, alt: data.alt, published,
            category: data.category, status: data.status };
        const news = previous ? state.news.map((post) => post.id === id ? entry : post) : [entry, ...state.news];
        if (!save({ ...state, news })) throw new Error("O navegador não conseguiu guardar a imagem. Liberta espaço ou usa uma imagem mais pequena.");
        state.news = news;
        return [data.status === "Publicado" ? "Novidade publicada · " + title : "Rascunho guardado · " + title, "Novidades"];
    },

    member(id, data, fields) {
        const previous = id ? scoped("members", id) : null;
        const lead = data.lead ? scoped("leads", data.lead) : null;
        const name = required(data.name);
        const chip = required(data.chip).toUpperCase();
        if (state.members.some((item) => item.id !== id && item.chip === chip)) throw new Error("Esta credencial já está atribuída.");
        const email = required(data.email);
        uniqueContact(local("members"), id, email);
        const number = previous?.number ?? String(Math.max(2100, ...state.members.map((member) => Number(member.number))) + 1);
        const member = write("members", id, { name, email, phone: phoneNumber(data.phone), number,
            plan: data.plan, chip, status: data.status, unit: state.unit });
        if (lead) {
            lead.stage = "Convertido";
            lead.member = member.id;
        }
        const sent = previous ? [] : sendQuestionnaires(member, fields.getAll("templates").map(String), "Gestão", "manager");
        return [memberLabel(member) + (previous ? " · ficha atualizada" : " · inscrição registada") +
            (sent.length ? " · " + sent.length + (sent.length === 1 ? " questionário enviado" : " questionários enviados") : ""), "Sócios"];
    },
    async "member-import"(_, data, fields) {
        const file = fields.get("file");
        const text = file instanceof File && file.size ? await file.text() : data.csv ?? "";
        const rows = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => line.split(line.includes(";") ? ";" : ","));
        if (rows[0]?.[0]?.toLocaleLowerCase("pt").startsWith("nome")) rows.shift();
        if (!rows.length) throw new Error("Não há linhas para importar.");
        let added = 0;
        const skipped = [];
        for (const [name = "", , email = "", phone = "", plan = "", chip = ""] of rows) {
            const key = chip.trim().toUpperCase() || "GS-" + (3000 + state.members.length + added);
            if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) { skipped.push(name.trim() || "linha vazia"); continue; }
            if (state.members.some((item) => item.chip === key || (item.unit === state.unit && item.email.toLocaleLowerCase("pt") === email.trim().toLocaleLowerCase("pt")))) { skipped.push(name.trim()); continue; }
            let cleanPhone = "";
            try { cleanPhone = phoneNumber(phone.trim()); } catch { /* telefone inválido fica vazio */ }
            const number = String(Math.max(2100, ...state.members.map((member) => Number(member.number))) + 1);
            write("members", "", { name: name.trim(), email: email.trim(), phone: cleanPhone, number,
                plan: plans.includes(plan.trim()) ? plan.trim() : "Livre", chip: key, status: "Ativo", unit: state.unit });
            added++;
        }
        if (!added) throw new Error("Nenhum sócio importado. Já existem ou faltam nome e email: " + skipped.join(", "));
        return [added + " sócios importados" + (skipped.length ? " · ignorados: " + skipped.join(", ") : ""), "Sócios"];
    },
    access(_, data) {
        scan(required(data.chip));
    },
    visitor(_, data) {
        const name = required(data.name);
        state.access.unshift({ id: uid(), unit: state.unit, name, result: "Entrada",
            reason: "Visita assistida · passe simulado", time: new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }) });
        return [name + " · visita assistida registada", "Acesso"];
    },
    due(_, data) {
        const member = scoped("members", data.member);
        write("dues", "", { member: member.id, value: readNumber(data.value, .01, 2000), date: required(data.date), method: data.method, status: "Pendente" });
        return ["Quota criada · " + memberLabel(member), "Pagamentos"];
    },
    pay(id, data) {
        const due = requireItem(dues().find((item) => item.id === id));
        if (!["Pendente", "Falhado"].includes(due.status)) throw new Error("A quota já foi processada.");
        due.status = "Pago";
        due.method = data.method;
        due.document ??= docNumber(state, "FT");
        return ["Pagamento confirmado · " + memberName(due.member), "Pagamentos"];
    },
    refund(id) {
        const due = requireItem(dues().find((item) => item.id === id));
        if (due.status !== "Pago") throw new Error("Apenas se pode devolver uma quota paga.");
        due.status = "Reembolsado";
        due.credit ??= docNumber(state, "NC");
        return ["Devolução registada · " + memberName(due.member), "Pagamentos"];
    },
    class(id, data) {
        const previous = id ? scoped("classes", id) : null;
        const name = required(data.name);
        const instructor = required(data.instructor);
        const room = required(data.room);
        const limit = readNumber(data.limit, 1, 100);
        if (limit < (previous?.booked.length ?? 0)) throw new Error("A lotação não pode ficar abaixo das reservas ativas.");
        if (local("classes").some((item) => item.id !== id && !item.cancelled && item.date === data.date && item.time === data.time &&
            (item.instructor === instructor || item.room.toLocaleLowerCase("pt") === room.toLocaleLowerCase("pt")))) {
            throw new Error("Este professor ou esta sala já tem uma aula à mesma hora.");
        }
        const changes = previous ? [
            previous.date !== data.date && "passou para " + formatDate(data.date),
            previous.time !== data.time && "hora: " + previous.time + " → " + data.time,
            previous.room !== room && "sala: " + room,
            previous.instructor !== instructor && "substituição: " + instructor + " (em vez de " + previous.instructor + ")",
        ].filter(Boolean) : [];
        const session = write("classes", id, { name, date: required(data.date), time: required(data.time), instructor, room, limit,
            type: data.type, unit: state.unit, booked: previous?.booked ?? [], wait: previous?.wait ?? [], present: previous?.present ?? [],
            changed: changes.length ? changes.join(" · ") : previous?.changed });
        if (changes.length) notify(session.booked, name + " foi alterada: " + changes.join("; ") + ".");
        while (session.booked.length < session.limit && session.wait.length) session.booked.push(session.wait.shift());
        filters.day = session.date;
        return [name + " · aula guardada", "Aulas"];
    },
    "class-book"(id, data) {
        const member = scoped("members", data.member);
        if (member.status !== "Ativo") throw new Error("Este sócio não tem uma adesão ativa.");
        const session = scoped("classes", id);
        return [setBooking(session, member.id), "Aulas", () => manageClass(id)];
    },
    "class-cancel"(id) {
        const session = scoped("classes", id);
        notify([...session.booked, ...session.wait], session.name + " de " + formatDate(session.date) + " às " + session.time + " foi cancelada.");
        Object.assign(session, { cancelled: true, booked: [], wait: [], present: [] });
        return [session.name + " · aula cancelada", "Aulas"];
    },
    lead(id, data) {
        const previous = id ? scoped("leads", id) : null;
        const lead = write("leads", id, { name: required(data.name), email: required(data.email), source: data.source,
            stage: previous?.stage === "Convertido" ? previous.stage : data.stage, unit: state.unit });
        return [lead.name + " · contacto guardado", "CRM"];
    },
    campaign(id, data) {
        if (id && scoped("campaigns", id).status !== "Rascunho") throw new Error("Esta campanha já foi enviada na demo.");
        write("campaigns", id, { title: required(data.title), audience: data.audience, channel: data.channel,
            content: required(data.content), status: "Rascunho", unit: state.unit });
        return ["Campanha guardada como rascunho.", "Campanhas"];
    },
    "campaign-send"(id) {
        const campaign = scoped("campaigns", id);
        if (campaign.status !== "Rascunho") throw new Error("Este envio já foi simulado.");
        campaign.recipients = campaignAudience(campaign);
        if (!campaign.recipients) throw new Error("Não há destinatários elegíveis nesta simulação.");
        campaign.status = "Enviada (simulação)";
        return ["Envio simulado para " + campaign.recipients + " destinatário(s).", "Campanhas"];
    },
    product(id, data) {
        if (id) scoped("products", id);
        write("products", id, { name: required(data.name), stock: readNumber(data.stock, 0, 10000),
            price: readNumber(data.price, .01, 9999), unit: state.unit });
        return ["Artigo atualizado.", "Loja"];
    },
    sale(id, data) {
        const product = scoped("products", id);
        const quantity = readNumber(data.quantity, 1, product.stock);
        write("sales", "", { name: product.name, quantity, price: product.price, method: data.method, unit: state.unit });
        product.stock -= quantity;
        return ["Venda registada · " + money(quantity * product.price), "Loja"];
    },
    "close-till"(_, data) {
        const cash = local("sales").filter((sale) => sale.method === "Numerário").reduce((sum, sale) => sum + sale.price * sale.quantity, 0);
        const difference = readNumber(data.count, 0, 99999) - cash;
        return ["Fecho de caixa registado · diferença " + money(difference), "Loja"];
    },
    staff(id, data) {
        if (id) scoped("staff", id);
        write("staff", id, { name: required(data.name), role: data.role, shift: required(data.shift), unit: state.unit });
        return ["Colaborador guardado.", "Equipa"];
    },
    appointment(_, data) {
        const member = scoped("members", data.member);
        const professional = local("staff").find((item) => data.type === "Nutrição" ? item.role === "Nutricionista" : /Professor/.test(item.role));
        if (!professional) throw new Error("Não há um profissional com este perfil na unidade.");
        if (local("appointments").some((item) => item.status === "Marcada" && item.date === data.date && item.time === data.time &&
            (item.member === member.id || item.professional === professional.name))) {
            throw new Error("O sócio ou o profissional já tem uma sessão à mesma hora.");
        }
        const sameSlot = local("classes").filter((item) => !item.cancelled && item.date === data.date && item.time === data.time);
        if (sameSlot.some((item) => item.booked.includes(member.id))) throw new Error("O sócio tem uma aula reservada a essa hora.");
        if (sameSlot.some((item) => item.instructor === professional.name)) throw new Error("O profissional está a dar uma aula a essa hora.");
        write("appointments", "", { member: member.id, type: data.type, professional: professional.name, date: required(data.date),
            time: required(data.time), status: "Marcada", unit: state.unit });
        return ["Marcação confirmada · " + data.type, "Agenda"];
    },
    training(id, data) {
        const subject = requireItem(workoutMember());
        const member = isMemberApp() ? subject : rosterMember(data.member);
        const previous = id ? editablePlan(id) : null;
        if (previous && previous.member !== member.id) throw new Error("Cria uma cópia para atribuir este plano a outro sócio.");
        const plan = write("training", id, { member: member.id, name: required(data.name), category: data.category,
            minutes: readNumber(data.minutes, 5, 240), focus: data.focus, owner: previous?.owner ?? (isMemberApp() ? "member" : "trainer"),
            exercises: previous?.exercises ?? [] });
        filters.coachMember = member.id;
        filters.trainingPlan = plan.id;
        return ["Plano de treino guardado.", "Treino"];
    },
    exercise(key, data) {
        const [id, exerciseId] = key.split("/");
        const plan = editablePlan(id);
        if (data.name === data.alternative) throw new Error("Escolhe uma alternativa diferente do exercício principal.");
        const entry = { id: exerciseId || uid(), name: required(data.name), sets: readNumber(data.sets, 1, 20),
            reps: readNumber(data.reps, 1, 500), load: selectedLoad(data), rest: readNumber(data.rest, 0, 600),
            notes: data.notes, alternative: data.alternative };
        const position = plan.exercises.findIndex((item) => item.id === exerciseId);
        if (position === -1) plan.exercises.push(entry);
        else plan.exercises[position] = entry;
        return ["Exercício guardado · " + entry.name, "Treino"];
    },
    "exercise-delete"(key) {
        const [id, exerciseId] = key.split("/");
        const plan = editablePlan(id);
        plan.exercises = plan.exercises.filter((entry) => entry.id !== exerciseId);
        return ["Exercício removido do plano.", "Treino"];
    },
    set(key, data) {
        const { exercise, session, plan } = liveExercise(key);
        const load = selectedLoad(data);
        const name = displayExercise(session, exercise);
        write("sets", "", { member: plan.member, plan: plan.id, session: session.id, exerciseId: exercise.id,
            date: session.date, exercise: name, reps: readNumber(data.reps, 1, 500), load,
            type: data.type, rpe: data.rpe ? readNumber(data.rpe, 1, 10) : null });
        filters.restUntil = exercise.rest ? Date.now() + exercise.rest * 1000 : 0;
        return ["Série registada · " + name, "Treino"];
    },
    "training-finish"(id) {
        const plan = visiblePlan(id);
        const session = activeWorkout(state, plan.member);
        if (session?.plan !== id) throw new Error("Este treino já não está em curso.");
        const completed = Boolean(sessionSets(state, session).length);
        if (completed) session.completed = true;
        else state.workoutSessions = state.workoutSessions.filter((entry) => entry.id !== session.id);
        filters.trainingPlan = "";
        filters.trainingTab = completed ? "Histórico" : "Planos";
        filters.restUntil = 0;
        return [completed ? "Treino concluído e guardado." : "Sessão vazia descartada.", "Treino"];
    },
    meal(id, data) {
        const member = scoped("members", data.member);
        write("nutrition", id, { member: member.id, meal: data.meal, food: required(data.food), notes: data.notes });
        filters.coachMember = member.id;
        return ["Refeição guardada no plano.", "Nutrição"];
    },
    weight(id, data) {
        const member = scoped("members", id);
        const source = context().route.startsWith("app") && state.role === "member" ? "Sócio" : "Nutricionista";
        write("measurements", "", { member: member.id, date: required(data.date), weight: readNumber(data.weight, 15, 500), source });
        return ["Peso registado.", "Nutrição"];
    },
    diary(id, data) {
        const member = scoped("members", id);
        write("diary", "", { member: member.id, date: required(data.date), meal: data.meal, food: required(data.food) });
        return ["Refeição registada no diário.", "Nutrição"];
    },
    reset() {
        state = seed();
        loggedProfile = undefined;
        filters.coachMember = "";
        filters.student = "";
        filters.studentSearch = "";
        filters.day = demoDay;
        filters.member = "";
        filters.memberStatus = "Todos";
        filters.dueStatus = "Todos";
        filters.catalog = "";
        filters.trainingPlan = "";
        filters.trainingTab = "Planos";
        filters.restUntil = 0;
        save(state);
        render();
        announce("Dados de demonstração repostos.");
    },
};

document.addEventListener("click", (event) => {
    const toggle = event.target.closest("[data-wheel-toggle]");
    if (toggle) {
        toggleWheel(toggle.closest(".wheel-field"));
        return;
    }
    const pick = event.target.closest("[data-wheel-option]");
    if (pick) {
        const control = pick.closest(".wheel");
        selectWheel(control, Number(pick.dataset.wheelOption), true);
        control.focus({ preventScroll: true });
        return;
    }
    const link = event.target.closest("a[href^='#']");
    if (link && dialog.open) dialog.close();
    const target = event.target.closest("[data-action]");
    if (!target) return;
    try {
        actions[target.dataset.action]?.(target.dataset.id ?? "");
    } catch (error) {
        announce(error.message);
    }
});

document.addEventListener("scroll", (event) => {
    const wheel = event.target;
    if (wheel.matches?.("[data-news-rail]")) {
        syncNewsRail(wheel);
        return;
    }
    if (!wheel.matches?.(".wheel") || !wheel.firstElementChild.offsetHeight) return;
    const index = Math.round(wheel.scrollTop / wheel.firstElementChild.offsetHeight);
    if (index !== Number(wheel.dataset.wheelIndex)) selectWheel(wheel, index);
}, true);

document.addEventListener("keydown", (event) => {
    const wheel = event.target.closest?.(".wheel");
    if (!wheel) return;
    const current = Number(wheel.dataset.wheelIndex);
    const keys = { ArrowUp: current - 1, ArrowDown: current + 1, PageUp: current - 5, PageDown: current + 5,
        Home: 0, End: wheel.children.length - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    selectWheel(wheel, keys[event.key], true);
});

document.addEventListener("submit", async (event) => {
    const element = event.target.closest("[data-form]");
    if (!element) return;
    event.preventDefault();
    const submitter = event.submitter;
    if (submitter?.disabled) return;
    const fields = new FormData(element);
    const data = Object.fromEntries([...fields].filter(([, value]) => typeof value === "string")
        .map(([key, value]) => [key, value.trim()]));
    try {
        if (submitter) submitter.disabled = true;
        const operation = submissions[element.dataset.form]?.(element.dataset.id ?? "", data, fields);
        const result = operation instanceof Promise ? await operation : operation;
        if (dialog.open) dialog.close();
        if (result) {
            const [message, type, next] = result;
            commit(message, type);
            next?.();
        }
    } catch (error) {
        const output = element.querySelector(".form-error");
        if (output) output.textContent = error.message;
        else announce(error.message);
    } finally {
        if (submitter) submitter.disabled = false;
    }
});

document.addEventListener("input", (event) => {
    const target = event.target;
    if (target.id === "global-query") searchResults(target.value);
    const key = target.dataset.control;
    if (target instanceof HTMLInputElement && Object.hasOwn(filters, key)) {
        filters[key] = target.value;
        render();
    }
});

document.addEventListener("change", (event) => {
    const target = event.target;
    const key = target.dataset.control;
    if (key === "agendaDate" && target.value) {
        filters.day = target.value;
        render();
        return;
    }
    if (!(target instanceof HTMLSelectElement)) return;
    if (key === "unit") updateUnit(target.value);
    else if (key === "role" && Object.hasOwn(roles, target.value)) {
        state.role = target.value;
        filters.student = "";
        filters.studentSearch = "";
        filters.coachMember = "";
        filters.trainingPlan = "";
        filters.trainingTab = "Planos";
        filters.restUntil = 0;
        recordAppLogin();
        save(state);
        if (location.hash === "#app") render();
        else location.hash = "app";
    } else if (key === "mobileMember" && state.role === "member") {
        const member = scoped("members", target.value);
        state.mobileMembers ??= {};
        state.mobileMembers[state.unit] = member.id;
        filters.trainingPlan = "";
        filters.trainingTab = "Planos";
        filters.restUntil = 0;
        recordAppLogin();
        save(state);
        render();
    } else if (Object.hasOwn(filters, key)) {
        filters[key] = target.value;
        if (key === "coachMember") filters.trainingPlan = "";
        render();
    }
});

dialog.addEventListener("close", () => {
    dialog.querySelector(".exercise-demo-video")?.pause();
    if (!dialog.open && dialogReturnFocus?.isConnected) dialogReturnFocus.focus({ preventScroll: true });
});

window.addEventListener("hashchange", () => {
    recordAppLogin();
    render(true);
});
window.addEventListener("storage", (event) => {
    if (event.key === "gymsoftware.demo.v1") {
        state = load();
        render();
    }
});

recordAppLogin();
render();
window.setInterval(tickRest, 1000);
fetch("./catalogo.json").then((response) => response.json()).then((data) => {
    catalog = data;
    if (context().route === "catalog") render();
}).catch(() => {
    if (context().route === "catalog") announce("O catálogo está indisponível. Recarrega a página para tentar novamente.");
});

if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("./sw.js").catch(() => {
        // The demo remains usable online if the browser blocks service workers.
    });
}
