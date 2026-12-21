import { demoDay, exerciseVideos, formatDate, memberLabel, money, number, roles, units } from "./data.js";
import { brandHues } from "./brand.js";
import { activeWorkout, displayExercise, lastSet, performance, sessionSets, workoutVolume } from "./workouts.js";
import { canSeeAnswers, canSend, fillable, template } from "./questionnaires.js";

const paths = {
    play: "M8 5l12 7-12 7z",
    dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    people: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-4 M16 3a4 4 0 0 1 0 8",
    door: "M3 21h18 M6 21V4h12v17 M14 12h.01",
    calendar: "M3 7h18v14H3z M3 11h18 M8 3v6 M16 3v6",
    finance: "M2 5h20v14H2z M2 9h20 M6 15h4",
    leads: "M3 5h18l-7 8v5l-4 2v-7z",
    training: "M6 6v12 M3 9v6 M21 9v6 M18 6v12 M6 12h12",
    nutrition: "M12 6c3-3 7-2 8 2 2 5-2 12-5 12-1 0-2-1-3-1s-2 1-3 1c-3 0-7-7-5-12 1-4 5-5 8-2z M12 6c0-2 1-3 3-4",
    megaphone: "M3 10v4h5l10 4V6l-10 4H3z M8 14l2 6h3l-2-5 M21 9v6",
    shop: "M4 8h16l1 13H3z M8 9V7a4 4 0 0 1 8 0v2",
    report: "M3 20h18 M6 16v-5 M12 16V4 M18 16V8",
    settings: "M3 6h18 M3 12h18 M3 18h18 M8 4v4 M16 10v4 M10 16v4",
    phone: "M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z M11 18h2",
    search: "M21 21l-5-5 M18 11a7 7 0 1 0-14 0 7 7 0 0 0 14 0",
    plus: "M12 5v14 M5 12h14",
    right: "M5 12h14 M13 6l6 6-6 6",
    menu: "M4 6h16 M4 12h16 M4 18h16",
    close: "M6 6l12 12 M18 6 6 18",
    book: "M5 3h14v18H5z M8 7h8 M8 11h8 M8 15h5",
    clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2",
    check: "m5 12 4 4L19 6",
    down: "m6 9 6 6 6-6",
};

export function icon(name, size = 17) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (paths[name] ?? paths.dashboard) + '"/></svg>';
}

export function e(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[char]);
}

const initials = (name) => name.split(" ").slice(0, 2).map((part) => part[0]).join("");
const avatar = (name) => '<span class="avatar">' + e(initials(name)) + '</span>';
const statusColors = {
    "Ativo": "success", "Pago": "success", "Entrada": "success", "Saída": "success", "Realizada": "success",
    "Marcada": "accent", "Pendente": "warning", "Em atraso": "warning", "Falhado": "danger", "Recusada": "danger",
    "Cancelada": "danger", "Congelado": "warning", "Enviada (simulação)": "success", "Reembolsado": "accent",
    "Respondido": "success", "A rever": "danger",
};

export function badge(value) {
    return '<span class="badge ' + (statusColors[value] ?? "") + '">' + e(value) + '</span>';
}

export function button(text, action, id = "", tone = "secondary", symbol = "") {
    return '<button type="button" class="button ' + tone + '" data-action="' + e(action) + '" data-id="' + e(id) + '">' +
        (symbol ? icon(symbol, 15) : "") + e(text) + '</button>';
}

const link = (text, route, tone = "secondary", symbol = "") =>
    '<a class="button ' + tone + '" href="#' + e(route) + '">' + (symbol ? icon(symbol, 15) : "") + e(text) + '</a>';

export function options(items, selected = "") {
    return items.map((item) => {
        const [value, label] = Array.isArray(item) ? item : [item, item];
        return '<option value="' + e(value) + '"' + (String(value) === String(selected) ? " selected" : "") + ">" + e(label) + "</option>";
    }).join("");
}

export const field = (label, input) => '<label class="field"><span>' + e(label) + '</span>' + input + '</label>';
export function input(name, value = "", type = "text", extra = "") {
    return '<input name="' + e(name) + '" type="' + e(type) + '" value="' + e(value) + '" ' + extra + ">";
}
export const select = (name, choices, selected = "") =>
    '<select name="' + e(name) + '">' + options(choices, selected) + '</select>';

const empty = (message) => '<p class="empty">' + e(message) + '</p>';
const page = (title, subtitle, actions = "") =>
    '<header class="page-title"><div><h1>' + e(title) + '</h1><p>' + e(subtitle) + '</p></div><div class="actions">' + actions + '</div></header>';
const panel = (title, content, action = "", subtitle = "") =>
    '<section class="panel padded"><header class="panel-head"><div><h2>' + e(title) + '</h2>' +
    (subtitle ? '<p>' + e(subtitle) + '</p>' : '') + '</div>' + action + '</header>' + content + '</section>';
const item = (title, detail, end = "", symbol = "") =>
    '<div class="row-item">' + (symbol ? '<span class="tile-icon">' + icon(symbol) + '</span>' : "") +
    '<div class="row-main"><strong>' + e(title) + '</strong><small>' + e(detail) + '</small></div>' + end + '</div>';
const table = (headers, rows, message = "Não há registos a apresentar.") =>
    rows.length ? '<div class="table-wrap"><table><thead><tr>' + headers.map((header) => '<th scope="col">' + e(header) + '</th>').join("") +
    '</tr></thead><tbody>' + rows.map((row) => '<tr>' + row.map((cell) => '<td>' + cell + '</td>').join("") + '</tr>').join("") +
    '</tbody></table></div>' : empty(message);
const metric = (label, value, note, symbol, color = "") =>
    '<article class="panel metric"><div class="metric-top"><span class="tile-icon ' + color + '">' + icon(symbol) + '</span>' +
    e(label) + '</div><strong class="metric-value">' + e(value) + '</strong><small>' + e(note) + '</small></article>';
const meter = (current, total) =>
    '<span class="meter" role="progressbar" aria-label="Ocupação" aria-valuemin="0" aria-valuemax="' + total +
    '" aria-valuenow="' + Math.min(total, current) + '"><span style="width:' + Math.min(100, 100 * current / total) + '%"></span></span>';

const nav = [
    ["Operação", [
        ["overview", "Visão geral", "dashboard"], ["members", "Sócios e planos", "people"],
        ["access", "Receção e acessos", "door"], ["classes", "Agenda e aulas", "calendar"], ["payments", "Pagamentos", "finance"],
    ]],
    ["Crescimento", [
        ["crm", "Funil comercial", "leads"], ["campaigns", "Campanhas", "megaphone"], ["news", "Novidades", "book"], ["shop", "Loja e stock", "shop"],
    ]],
    ["Equipa e gestão", [
        ["team", "Equipa e consultas", "people"], ["students", "Alunos", "people"], ["training", "Treino", "training"], ["nutrition", "Nutrição", "nutrition"],
        ["reports", "Relatórios", "report"], ["settings", "Definições", "settings"], ["catalog", "Catálogo funcional", "book"],
    ]],
];

export const routes = new Set(nav.flatMap(([, links]) => links.map(([route]) => route)).concat(["app", "app-agenda", "app-training", "app-nutrition", "app-account", "app-news", "app-consultas", "app-students"]));
export const moduleLinks = nav.flatMap(([, links]) => links);

function navigation(links, route, css) {
    return links.map(([target, name, symbol]) =>
        '<a href="#' + target + '" class="' + css + (target === route ? " active" : "") + '"' +
        (target === route ? ' aria-current="page"' : '') + '>' + icon(symbol, 16) + '<span>' + name + '</span></a>').join("");
}

const brand = (route) => '<a class="brand" href="#' + route + '"><svg class="brand-logo" viewBox="0 0 512 512" width="39" height="39" aria-hidden="true"><rect width="512" height="512" rx="108" style="fill:var(--accent)"/><path d="M111 265h69l37-83 58 147 35-64h91" fill="none" stroke="#fff" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/></svg><span><strong>Gym Core</strong><small>Demonstração interativa</small></span></a>';
const unitSelect = (state) => '<label class="field"><span>Unidade</span><select data-control="unit">' +
    options(Object.entries(units).map(([id, unit]) => [id, unit.name]), state.unit) + '</select></label>';

export function backoffice(ctx, content) {
    const { state, route } = ctx;
    const label = moduleLinks.find(([id]) => id === route)?.[1] ?? "Visão geral";
    return '<div class="layout"><aside class="sidebar" id="sidebar" aria-label="Navegação de gestão">' + brand("overview") +
        unitSelect(state) + nav.map(([group, links]) => '<div class="nav-group"><p>' + group + '</p>' +
        navigation(links, route, "nav-link") + '</div>').join("") +
        '<div class="side-footer"><a class="nav-link" href="#app">' + icon("phone") + 'Abrir experiência móvel' +
        icon("right", 14) + '</a></div></aside><div class="workspace"><header class="toolbar">' +
        '<div class="breadcrumb"><button class="button secondary icon-only mobile-menu" type="button" data-action="menu" aria-label="Menu" aria-expanded="false">' +
        icon("menu") + '</button><span>Gestão</span><span aria-hidden="true">/</span><strong>' + e(label) + '</strong></div>' +
        '<div class="toolbar-actions"><button type="button" class="button secondary search" data-action="search" aria-label="Pesquisar módulos e sócios">' +
        icon("search", 15) + '<span>Pesquisar</span></button><span class="badge accent desktop-only">Ambiente de demo</span>' +
        button("O meu perfil", "profile-edit", "", "secondary desktop-only", "people") + link("App", "app", "quiet", "phone") + '</div></header><main id="content" class="content" tabindex="-1">' + content + '</main></div></div>';
}

function chart(period) {
    const data = period === "Anteriores" ? [8, 12, 10, 19, 16, 23, 14] : [11, 20, 16, 25, 21, 28, 19];
    const x = (index) => 56 + index * 64;
    const y = (value) => 155 - value * 4.3;
    const points = data.map((value, index) => x(index) + "," + y(value));
    const grid = [0, 10, 20, 30].map((value) =>
        '<line x1="45" x2="458" y1="' + y(value) + '" y2="' + y(value) + '" stroke="#eef0f3"/>' +
        '<text x="35" y="' + (y(value) + 4) + '" text-anchor="end">' + value + '</text>').join("");
    const days = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((day, index) =>
        '<text x="' + x(index) + '" y="180" text-anchor="middle">' + day + '</text>').join("");
    const dots = data.map((value, index) =>
        '<circle cx="' + x(index) + '" cy="' + y(value) + '" r="4" fill="white" stroke="var(--accent)" stroke-width="2"><title>' +
        value + ' entradas</title></circle>').join("");
    return '<svg class="chart" viewBox="0 0 470 192" role="img" aria-label="Amostra semanal de entradas: ' +
        data.join(", ") + '"><defs><linearGradient id="chart-fill" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop style="stop-color:var(--accent)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--accent-soft)" stop-opacity=".18"/></linearGradient></defs>' +
        grid + '<polygon points="' + x(0) + ',155 ' + points.join(" ") + ' ' + x(6) + ',155" fill="url(#chart-fill)"/>' +
        '<polyline points="' + points.join(" ") + '" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round"/>' +
        dots + days + '</svg><p class="chart-legend">Entradas por dia · amostra de demonstração</p>';
}

function activity(ctx, limit = 5) {
    const entries = ctx.local("audit").sort((a, b) => b.time.localeCompare(a.time)).slice(0, limit);
    return '<div class="activity">' + (entries.length ? entries.map((entry) =>
        item(entry.actor ?? "Demonstração", entry.label + " · " + entry.type + " · " + new Date(entry.time).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }),
            "", entry.type === "Acesso" ? "door" : entry.type === "Pagamentos" ? "finance" : "clock")).join("") :
        empty("Nesta unidade ainda não há atividade.")).concat("</div>");
}

function overview(ctx) {
    const { state, scopedDues, filters } = ctx;
    const members = ctx.local("members");
    const count = state.inside[state.unit].length;
    const sessions = ctx.local("classes").filter((session) => session.date === demoDay && !session.cancelled);
    const received = scopedDues.filter((due) => due.status === "Pago").reduce((sum, due) => sum + due.value, 0);
    const failed = scopedDues.filter((due) => due.status === "Falhado").length;
    return '<section class="banner"><div><p class="overline">' + e(formatDate(demoDay, { weekday: "long", day: "numeric", month: "long" })) +
        '</p><h1>Visão geral</h1><p>Acompanha a receção, as aulas e as quotas da tua unidade num só lugar.</p></div><div class="actions">' +
        button("Novo sócio", "member-edit", "", "primary", "plus") + link("Receção", "access", "secondary", "door") + '</div></section>' +
        '<div class="metric-grid">' + metric("Sócios ativos", members.filter((member) => member.status === "Ativo").length, "Na unidade selecionada", "people") +
        metric("Ocupação agora", count + " / " + units[state.unit].capacity, "Controlos de entrada simulados", "door", "green") +
        metric("Quotas recebidas", money(received), failed + " a regularizar", "finance", "orange") +
        metric("Aulas de hoje", sessions.length, sessions.reduce((sum, session) => sum + session.booked.length, 0) + " reservas", "calendar", "blue") + "</div>" +
        '<div class="split">' + panel("Afluência semanal", chart(filters.period),
            '<select aria-label="Período do gráfico" data-control="period">' + options(["Últimos 7 dias", "Anteriores"], filters.period) + '</select>') +
        panel("Atividade recente", activity(ctx), "", "Ações registadas nesta unidade") + '</div><div class="split">' +
        panel("Agenda de hoje", sessions.length ? sessions.map((session) => item(session.name,
            session.time + " · " + session.instructor + " · " + session.room,
            badge(session.booked.length + "/" + session.limit + " lugares"), "calendar")).join("") : empty("Sem sessões hoje."),
            link("Ver agenda", "classes", "quiet", "right")) +
        panel("Estado da unidade", item(units[state.unit].name, units[state.unit].description, badge(state.settings.offline ? "Modo offline" : "Em direto"), "door") +
            meter(count, units[state.unit].capacity), link("Definições", "settings", "secondary")) + "</div>";
}

function members(ctx) {
    const { filters } = ctx;
    const members = ctx.local("members").filter((member) =>
        (filters.memberStatus === "Todos" || filters.memberStatus === member.status || (filters.memberStatus === "Em atraso" && ctx.blocked(member.id))) &&
        [member.name, member.email, member.phone, member.number, member.chip, member.plan].some((value) => value.toLocaleLowerCase("pt").includes(filters.member.toLocaleLowerCase("pt"))));
    return page("Sócios e planos", "Ficha de sócio, estado da adesão e credenciais.", button("Importar sócios", "member-import", "", "secondary") + button("Novo sócio", "member-edit", "", "primary", "plus")) +
        '<section class="panel"><div class="filters"><input aria-label="Pesquisar sócios" placeholder="Pesquisar nome, número de sócio ou chip…" data-control="member" value="' +
        e(filters.member) + '"><select aria-label="Estado do sócio" data-control="memberStatus">' +
        options(["Todos", "Ativo", "Congelado", "Cancelado", "Em atraso"], filters.memberStatus) + '</select></div>' +
        table(["Sócio", "Telemóvel", "Plano", "Credencial", "Estado", "Ações"], members.map((member) => [
            '<div class="inline">' + avatar(member.name) + '<span><strong>' + e(member.name) + '</strong><small class="cell-sub">' + e("Sócio n.º " + member.number + " · " + member.email) + '</small></span></div>',
            e(member.phone || "—"), e(member.plan), '<span class="chip">' + e(member.chip) + '</span>',
            badge(member.status === "Ativo" && ctx.blocked(member.id) ? "Em atraso" : member.status),
            button("Editar ficha", "member-edit", member.id),
        ])) + "</section>";
}

function access(ctx) {
    const { state } = ctx;
    const last = ctx.local("access")[0];
    const inside = state.inside[state.unit].length;
    return page("Receção e acessos", "Simula a passagem pelo torniquete e acompanha a ocupação.", button("Passe de visitante", "visitor", "", "secondary", "plus")) +
        '<div class="split equal">' + panel("Leitor de entrada",
            '<form class="fields" data-form="access">' + field("Chip, código ou nome do sócio", input("chip", "", "text",
                'placeholder="Ex. GS-1042 ou Mariana Costa" required maxlength="90" list="access-suggestions" autocomplete="off"')) +
            '<datalist id="access-suggestions">' + ctx.local("members").map((person) =>
                '<option value="' + e(person.name) + '" label="' + e("Sócio n.º " + person.number + " · " + person.chip) + '"></option>').join("") + '</datalist>' +
            '<button class="button primary" type="submit">' + icon("door") + 'Validar acesso</button></form><br>' +
            '<div class="actions">' + ctx.local("members").slice(0, 4).map((member) =>
                button(memberLabel(member) + " · " + member.chip, "scan", member.id)).join("") + "</div>" +
            (last ? '<br><div class="entry-result ' + (last.result === "Recusada" ? "blocked" : "") + '"><strong>' +
                 e(last.result + " · " + (last.member ? ctx.name(last.member) : last.name)) + '</strong><p>' + e(last.reason) + '</p></div>' : ''),
            badge(state.settings.offline ? "Modo offline" : "Leitor de demo")) +
        panel("Ocupação", '<strong class="metric-value">' + inside + " / " + units[state.unit].capacity + "</strong><br>" +
            meter(inside, units[state.unit].capacity) + "<br>" +
            (inside ? state.inside[state.unit].map((id) => item(ctx.name(id), "No interior", button("Registar saída", "scan", id))).join("") : empty("Sem passagens em aberto."))) +
        '</div>' + panel("Histórico de passagens", table(["Hora", "Pessoa", "Resultado", "Motivo"], ctx.local("access").map((event) =>
            [e(event.time), e(event.member ? ctx.name(event.member) : event.name), badge(event.result), e(event.reason)])));
}

function payments(ctx) {
    const rollup = (status) => money(ctx.scopedDues.filter((due) => due.status === status).reduce((sum, due) => sum + due.value, 0));
    return page("Pagamentos", "Quotas, falhas de cobrança e documentos de demonstração.", button("Nova quota", "new-due", "", "primary", "plus")) +
        '<div class="metric-grid">' + metric("Recebido", rollup("Pago"), "Confirmado na demo", "finance", "green") +
        metric("Pendente", rollup("Pendente"), "A aguardar confirmação", "clock") +
        metric("Falhado", rollup("Falhado"), "Pode bloquear a entrada", "finance", "orange") +
        metric("Reembolsado", rollup("Reembolsado"), "Devoluções simuladas", "finance", "blue") + "</div>" +
        '<section class="panel"><div class="filters"><label>Estado <select data-control="dueStatus" aria-label="Filtrar pagamentos">' +
        options(["Todos", "Pago", "Pendente", "Falhado", "Reembolsado"], ctx.filters.dueStatus) +
        '</select></label>' + button("Exportar CSV", "export", "payments", "quiet") + '</div>' +
        table(["Sócio", "Vencimento", "Valor", "Estado", "Ações"], ctx.scopedDues
            .filter((due) => ctx.filters.dueStatus === "Todos" || due.status === ctx.filters.dueStatus)
            .map((due) => [e(ctx.name(due.member)), e(formatDate(due.date)), '<strong>' + money(due.value) + '</strong><small class="cell-sub">' + e(due.method) + '</small>',
            badge(due.status), '<div class="actions">' +
            (due.status === "Pago" ? button("Documento", "document", due.id) + button("Devolver", "refund", due.id, "danger") :
            due.status === "Reembolsado" ? button("Nota de crédito", "document", due.id) :
            button("Regularizar", "pay", due.id, "quiet") + (due.status === "Pendente" ? button("Simular falha", "fail-due", due.id) : "")) + "</div>",
        ])) + "</section>";
}

function agenda(ctx, mobile = false) {
    const days = [demoDay, "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"];
    const memberView = mobile && ctx.state.role === "member";
    const sessions = ctx.local("classes")
        .filter((session) => session.date === ctx.filters.day &&
            (!mobile || ctx.state.role !== "trainer" || session.instructor === ctx.profile?.name))
        .sort((a, b) => a.time.localeCompare(b.time));
    const dayPicker = days.map((date) => '<button class="button secondary" type="button" data-action="day" data-id="' + date +
        '" aria-pressed="' + (date === ctx.filters.day) + '">' + e(formatDate(date, { weekday: "short", day: "numeric" })) + '</button>').join("");
    return page(mobile ? "Agenda" : "Agenda e aulas", memberView ? "Reserva aulas e acompanha as tuas marcações." : "Horários, vagas, presença e listas de espera.",
        memberView ? "" : button("Nova aula", "class-edit", "", "primary", "plus")) + '<div class="actions day-picker" aria-label="Dias da semana">' + dayPicker +
        '<input type="date" aria-label="Ir para data" data-control="agendaDate" value="' + e(ctx.filters.day) + '"></div>' +
        '<div class="class-grid">' + (sessions.length ? sessions.map((session) => {
            const member = ctx.member?.id;
            const registered = session.booked.includes(member);
            const waiting = session.wait.includes(member);
            const action = registered ? "Cancelar reserva" : waiting ? "Sair da lista" : session.booked.length >= session.limit ? "Entrar na lista de espera" : "Reservar";
            return '<article class="panel class-card"><div class="inline">' + badge(session.cancelled ? "Cancelada" : session.type) + (session.changed && !session.cancelled ? badge("Alterada") : "") +
                '<strong>' + e(session.time) + '</strong></div><h2>' + e(session.name) + '</h2><p>' + e(session.instructor) + " · " + e(session.room) + '</p>' +
                (session.changed && !session.cancelled ? '<p class="hint">Alteração: ' + e(session.changed) + '</p>' : "") + meter(session.booked.length, session.limit) + '<small>' + session.booked.length + "/" + session.limit + " lugares · " + session.wait.length + " em espera</small>" +
                (session.cancelled ? "" : memberView ? (member ? button(action, "self-book", session.id, "quiet") : "") :
                '<div class="actions">' + button("Gerir aula", "manage-class", session.id, "quiet") + button("Editar", "class-edit", session.id) + '</div>') + '</article>';
        }).join("") : empty("Sem aulas neste dia. Escolhe outra data.")) + "</div>" +
        (memberView ? "<br>" + panel("Próximas marcações", appointments(ctx, true), button("Marcar sessão", "appointment", "", "quiet")) : "");
}

function crm(ctx) {
    const stages = ["Novo", "Visita marcada", "Proposta", "Convertido"];
    return page("Funil comercial", "Acompanha contactos e transforma propostas em adesões.", button("Novo contacto", "lead-edit", "", "primary", "plus")) +
        '<div class="three">' + stages.map((stage) => {
            const leads = ctx.local("leads").filter((lead) => lead.stage === stage);
            return '<section class="column-card"><h2>' + e(stage) + ' <span class="badge">' + leads.length + '</span></h2>' +
                (leads.length ? leads.map((lead) => '<article class="lead"><h3>' + e(lead.member ? ctx.name(lead.member) : lead.name) + '</h3><p class="hint">' +
                    e(lead.source + " · " + lead.email) + '</p><div class="actions">' + button("Editar", "lead-edit", lead.id) +
                    (stage !== "Convertido" ? button(stage === "Proposta" ? "Converter" : "Avançar", "lead-advance", lead.id, "quiet") : "") +
                    '</div></article>').join("") : empty("Sem contactos")) + "</section>";
        }).join("") + "</div>";
}

function campaigns(ctx) {
    return page("Campanhas", "Prepara uma comunicação e simula o envio para um segmento.", button("Nova campanha", "campaign-edit", "", "primary", "plus")) +
        '<div class="class-grid">' + (ctx.local("campaigns").map((campaign) =>
            '<article class="panel class-card"><div class="inline">' + badge(campaign.status) + '<small>' + e(campaign.channel) +
            '</small></div><h2>' + e(campaign.title) + '</h2><p>' + e(campaign.content) + '</p><small>' + e(campaign.audience) +
            (campaign.recipients !== undefined ? " · " + campaign.recipients + " destinatários" : "") + '</small><div class="actions">' +
            (campaign.status === "Rascunho" ? button("Editar", "campaign-edit", campaign.id) + button("Pré-visualizar envio", "campaign-send", campaign.id, "quiet") : "") +
            '</div></article>').join("") || empty("Cria uma campanha para esta unidade.")) + "</div>";
}

function shop(ctx) {
    const sales = ctx.local("sales");
    return page("Loja e stock", "Vendas simuladas, inventário e movimentos da unidade.", button("Novo artigo", "product-edit", "", "primary", "plus")) +
        '<div class="split">' + panel("Inventário", table(["Artigo", "Stock", "Preço", "Ações"], ctx.local("products").map((product) =>
            [e(product.name), badge(product.stock <= 5 ? product.stock + " · baixo stock" : product.stock), money(product.price),
                '<div class="actions">' + button("Vender", "sale", product.id, "quiet") + button("Editar stock", "product-edit", product.id) + "</div>",
            ]))) + panel("Movimentos de caixa", (sales.length ? sales.map((sale) =>
            item(sale.name, sale.quantity + " × " + money(sale.price), '<strong>' + money(sale.price * sale.quantity) + '</strong>', "shop")).join("") :
            empty("Ainda não há vendas nesta sessão.")), button("Fecho de caixa", "close-till", "", "secondary")) + "</div>";
}

function appointments(ctx, memberOnly = false, type = null) {
    const selected = ctx.local("appointments")
        .filter((entry) => (!memberOnly || entry.member === ctx.member?.id) && (!type || entry.type === type))
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    if (!selected.length) return empty("Sem marcações para apresentar.");
    return selected.map((entry) => item(entry.type + (memberOnly ? "" : " · " + ctx.name(entry.member)),
        formatDate(entry.date) + " · " + entry.time + " · " + entry.professional,
        '<div class="actions">' + badge(entry.status) +
        (entry.status === "Marcada" ? (memberOnly ? button("Cancelar", "appointment-cancel", entry.id) :
            button("Concluir", "appointment-complete", entry.id, "quiet") + button("Cancelar", "appointment-cancel", entry.id)) : "") + "</div>", "calendar")).join("");
}

function team(ctx) {
    return page("Equipa e consultas", "Organiza turnos, sessões individuais e consultas.",
        button("Marcar sessão", "appointment", "", "primary", "plus")) +
        '<div class="split equal">' + panel("Colaboradores", ctx.local("staff").map((person) =>
            item(person.name, person.role + " · " + person.shift, button("Editar", "staff-edit", person.id), "people")).join(""),
            button("Adicionar", "staff-edit", "", "quiet", "plus")) +
        panel("Agenda individual", appointments(ctx), "", "Treino pessoal e consultas de nutrição") + "</div>";
}

// Questionários: campos do formulário, painel da ficha do aluno e lista na app do sócio.
const sentLabel = (entry) => "Enviado por " + entry.sentBy + " · " + formatDate(entry.sentAt);

function choiceGroup(question, value, kind, choices) {
    const name = "q-" + question.id;
    const picked = (choice) => kind === "checkbox" ? (value ?? []).includes(choice) : String(value ?? "") === String(choice);
    return '<fieldset class="field choice-field"><legend>' + e(question.label) + (question.optional ? ' <small>(opcional)</small>' : '') +
        '</legend><div class="choice-row">' + choices.map(([choice, label]) =>
        '<label class="choice"><input type="' + kind + '" name="' + e(name) + '" value="' + e(choice) + '"' +
        (picked(choice) ? " checked" : "") + (kind === "radio" && !question.optional ? " required" : "") + '><span>' + e(label) + '</span></label>').join("") +
        '</div>' + (question.type === "scale" ? '<small class="hint">1 = ' + e(question.low) + ' · 5 = ' + e(question.high) + '</small>' : '') + '</fieldset>';
}

function questionField(question, value) {
    const name = "q-" + question.id;
    const label = question.label + (question.unit ? " (" + question.unit + ")" : "") + (question.optional ? " (opcional)" : "");
    const needed = question.optional ? "" : " required";
    if (question.type === "yesno") return choiceGroup(question, value, "radio", [["Sim", "Sim"], ["Não", "Não"]]);
    if (question.type === "scale") return choiceGroup(question, value, "radio", [1, 2, 3, 4, 5].map((step) => [step, step]));
    if (question.type === "multi") return choiceGroup(question, value, "checkbox", question.options.map((option) => [option, option]));
    if (question.type === "choice") return field(label, '<select name="' + e(name) + '"' + needed + '><option value="">Escolhe uma opção</option>' +
        options(question.options, value ?? "") + '</select>');
    if (question.type === "textarea") return field(label, '<textarea name="' + e(name) + '" maxlength="600" rows="2"' + needed + '>' + e(value ?? "") + '</textarea>');
    if (question.type === "number") return field(label, input(name, value ?? "", "number",
        'inputmode="decimal" min="' + question.min + '" max="' + question.max + '" step="' + question.step + '"' + needed));
    return field(label, input(name, value ?? "", "text", 'maxlength="200"' + needed));
}

export function questionnaireFields(entry, values = {}) {
    return entry.sections.map(([title, list]) => '<section class="question-section"><h3>' + e(title) + '</h3>' +
        list.map((question) => questionField(question, values[question.id])).join("") + '</section>').join("");
}

function answerText(question, value) {
    if (value === undefined || value === "" || (Array.isArray(value) && !value.length)) return "Sem resposta";
    if (Array.isArray(value)) return value.join(", ");
    if (question.type === "scale") return value + " de 5 (1 = " + question.low + ", 5 = " + question.high + ")";
    if (question.type === "number") return number(value) + (question.unit ? " " + question.unit : "");
    return String(value);
}

export function questionnaireAnswers(entry, record) {
    return entry.sections.map(([title, list]) => '<section class="question-section"><h3>' + e(title) + '</h3><dl class="answers">' +
        list.map((question) => {
            const flagged = question.risk && record.answers[question.id] === question.risk;
            return '<div' + (flagged ? ' class="flagged"' : '') + '><dt>' + e(question.label) + '</dt><dd>' +
                e(answerText(question, record.answers[question.id])) + (flagged ? ' ' + badge("A rever") : '') + '</dd></div>';
        }).join("") + '</dl></section>').join("");
}

export function memberQuestionnaires(ctx, member) {
    return (ctx.state.questionnaires ?? []).filter((entry) => entry.member === member?.id && template(entry.template))
        .sort((a, b) => (b.answeredAt ?? b.sentAt).localeCompare(a.answeredAt ?? a.sentAt));
}

function riskCallout(ctx, member) {
    const risks = memberQuestionnaires(ctx, member).filter((entry) => entry.risks?.length && canSeeAnswers(ctx.role, template(entry.template)))
        .flatMap((entry) => entry.risks);
    if (!risks.length) return "";
    return '<div class="callout warning"><strong>Saúde · respostas a rever antes de treinar</strong><ul class="risk-list">' +
        [...new Set(risks)].map((risk) => '<li>' + e(risk) + '</li>').join("") + '</ul></div><br>';
}

function questionnairePanel(ctx, member) {
    const role = ctx.role;
    const list = memberQuestionnaires(ctx, member).filter((entry) => canSend(role, template(entry.template)));
    const rows = list.map((entry) => {
        const model = template(entry.template);
        const visible = canSeeAnswers(role, model);
        const done = entry.status === "Respondido";
        const detail = done ? "Respondido a " + formatDate(entry.answeredAt) + " · " + entry.filledBy : sentLabel(entry);
        const end = '<div class="actions">' + (done && visible && entry.risks?.length ? badge("A rever") : "") + badge(entry.status) +
            (done && visible ? button("Ver respostas", "questionnaire-view", entry.id, "quiet") : "") +
            (!done && fillable(role).includes(model) ? button("Preencher agora", "questionnaire-fill", entry.id, "quiet") : "") + '</div>';
        return item(model.title, detail, end, "book");
    }).join("");
    const actions = '<div class="actions">' + button("Enviar", "questionnaire-send", member.id, "quiet", "plus") +
        (fillable(role).length ? button("Preencher agora", "questionnaire-new", member.id, "quiet", "book") : "") + '</div>';
    return panel("Questionários", rows || empty("Ainda não há questionários para este aluno."), actions,
        role === "manager" ? "As respostas são dados de saúde: só o PT e a nutricionista as veem." : "Anamnese, avaliações e check-ins");
}

function pendingCount(ctx, member) {
    return memberQuestionnaires(ctx, member).filter((entry) => entry.status === "Pendente" && canSend(ctx.role, template(entry.template))).length;
}

function students(ctx) {
    const { roster, filters, state } = ctx;
    const pupil = roster.find((member) => member.id === filters.student);
    if (!pupil) {
        const query = filters.studentSearch.trim().toLocaleLowerCase("pt");
        const matching = roster.filter((member) => [member.name, member.number, member.plan]
            .some((value) => String(value).toLocaleLowerCase("pt").includes(query)));
        return page(ctx.role === "trainer" ? "Os meus alunos" : "Alunos", "Abre uma ficha para acompanhar treinos, presença, sessões e questionários.",
            ctx.role === "trainer" ? button("Adicionar aluno", "student-add", "", "primary", "plus") : "") +
            '<section class="panel"><div class="filters"><input aria-label="Pesquisar alunos" placeholder="Nome, número de sócio ou plano" data-control="studentSearch" value="' +
            e(filters.studentSearch) + '"></div>' + table(["Aluno", "Plano", "Estado", "Questionários", ""], matching.map((member) => [
                '<strong>' + e(memberLabel(member)) + '</strong>', e(member.plan), badge(member.status),
                pendingCount(ctx, member) ? badge(pendingCount(ctx, member) + " por responder") : '<span class="hint">Em dia</span>',
                button("Abrir ficha", "student-open", member.id, "primary", "right"),
            ]), "Nenhum aluno corresponde à pesquisa.") + '</section>';
    }

    const sessions = state.workoutSessions.filter((session) => session.member === pupil.id && session.completed)
        .sort((a, b) => b.date.localeCompare(a.date));
    const plans = state.training.filter((plan) => plan.member === pupil.id);
    const appointments = ctx.local("appointments").filter((entry) => entry.member === pupil.id &&
        (ctx.role !== "trainer" || entry.professional === ctx.profile?.name))
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const classes = ctx.local("classes").filter((entry) =>
        (ctx.role !== "trainer" || entry.instructor === ctx.profile?.name) &&
        [entry.booked, entry.wait, entry.present].some((ids) => ids.includes(pupil.id)))
        .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const notes = (state.studentNotes ?? []).filter((entry) => entry.member === pupil.id);
    const results = performance(state, pupil.id).slice(0, 5);
    const historyRows = sessions.slice(0, 5).map((session) => {
        const sets = sessionSets(state, session);
        return item(session.title, formatDate(session.date) + " · " + sets.length + " séries · " +
            number(workoutVolume(sets)) + " kg de volume", button("Ver treino", "training-history", session.id), "training");
    }).join("");

    return page(pupil.name, "Sócio n.º " + pupil.number + " · " + pupil.plan, button("Voltar aos alunos", "student-back") +
        button("Gerir treinos", "student-training", pupil.id, "primary", "training")) + riskCallout(ctx, pupil) +
        '<div class="metric-grid">' + metric("Planos de treino", plans.length, "Rotinas atuais", "training") +
        metric("Treinos concluídos", sessions.length, sessions[0] ? "Último: " + formatDate(sessions[0].date) : "Sem sessões registadas", "check") +
        metric("Presenças em aulas", classes.filter((entry) => entry.present.includes(pupil.id)).length, "Aulas acompanhadas", "calendar") +
        metric("Sessões marcadas", appointments.filter((entry) => entry.status === "Marcada").length, "Agenda de acompanhamento", "clock") + '</div>' +
        '<div class="split equal">' + panel("Contacto e adesão", item(memberLabel(pupil), [pupil.email, pupil.phone].filter(Boolean).join(" · "),
            badge(pupil.status), "people")) +
        panel("Notas de acompanhamento", notes.map((entry) =>
            item(entry.text, entry.author + " · " + formatDate(entry.date))).join("") || empty("Ainda não há notas."),
            button("Adicionar nota", "student-note", pupil.id, "quiet", "plus")) + '</div>' + questionnairePanel(ctx, pupil) +
        '<div class="split equal">' + panel("Histórico de treino", historyRows || empty("Ainda não há treinos concluídos.")) +
        panel("Evolução por exercício", table(["Exercício", "Melhor carga", "Séries"], results.map((entry) =>
            [e(entry.name), e(number(entry.max) + " kg"), entry.sets]), "Ainda não há séries de trabalho concluídas.")) + '</div>' +
        '<div class="split equal">' + panel("Sessões individuais", appointments.slice(0, 8).map((entry) =>
            item(entry.type, formatDate(entry.date) + " · " + entry.time + " · " + entry.professional, badge(entry.status), "calendar")).join("") ||
            empty("Este aluno ainda não tem sessões marcadas.")) +
        panel("Aulas e presenças", classes.slice(0, 8).map((entry) =>
            item(entry.name, formatDate(entry.date) + " · " + entry.time,
                badge(entry.cancelled ? "Cancelada" : entry.present.includes(pupil.id) ? "Presente" :
                    entry.wait.includes(pupil.id) ? "Em espera" : "Reserva"), "calendar")).join("") ||
            empty("Este aluno ainda não tem aulas registadas.")) + '</div>' +
        (ctx.role === "manager" ? '<div class="split equal">' +
            panel("Quotas", ctx.scopedDues.filter((due) => due.member === pupil.id).slice(0, 6).map((due) =>
                item(money(due.value), formatDate(due.date) + " · " + due.method, badge(due.status), "finance")).join("") ||
                empty("Sem pagamentos registados.")) +
            panel("Acessos recentes", ctx.local("access").filter((entry) => entry.member === pupil.id).slice(0, 6).map((entry) =>
                item(entry.result, entry.time + " · " + entry.reason, "", "door")).join("") || empty("Sem passagens registadas.")) + '</div>' : "");
}

function coachSelector(ctx) {
    return '<label class="field"><span>Sócio</span><select data-control="coachMember">' +
        options(ctx.roster.map((member) => [member.id, memberLabel(member)]), ctx.subject?.id) + '</select></label>';
}

function routineCard(plan, working) {
    const inProgress = working?.plan === plan.id;
    const exercises = plan.exercises.length;
    return '<article class="panel class-card routine-card">' +
        '<div class="inline">' + badge(inProgress ? "Em curso" : plan.category) +
        '<small>' + (plan.owner === "member" ? "Rotina pessoal" : "Plano do PT") + '</small></div>' +
        '<h2>' + e(plan.name) + '</h2><p>' + e(plan.focus || "Treino de ginásio") + '</p>' +
        '<div class="routine-meta">' + icon("clock", 14) + ' ' + plan.minutes + ' min <span aria-hidden="true">·</span> ' +
        icon("training", 14) + ' ' + exercises + (exercises === 1 ? ' exercício' : ' exercícios') + '</div>' +
        button(inProgress ? "Retomar treino" : "Ver treino", "training-open", plan.id, inProgress ? "primary" : "quiet", "right") + '</article>';
}

function workoutVideos() {
    return '<div class="split equal">' + ["Pernas", "Peito"].map((group) =>
        panel(group, exerciseVideos.filter((video) => video.group === group).map((video) =>
            item(video.title, "Demonstração de execução", button("Ver vídeo", "exercise-video", video.exercise, "quiet", "play"), "training")).join(""))
    ).join("") + '</div>';
}

function workoutDetail(ctx, subject, plan, working, canEdit) {
    const isActive = working?.plan === plan.id;
    const entries = sessionSets(ctx.state, isActive ? working : null);
    const total = plan.exercises.reduce((sum, exercise) => sum + exercise.sets, 0);
    const counted = entries.filter((entry) => entry.type !== "Aquecimento").length;
    const elapsed = isActive && ctx.filters.restUntil > Date.now();
    const actions = (canEdit && !isActive ? button("Editar plano", "training-edit", plan.id) : "") +
        (ctx.route === "app-training" && ctx.state.role === "member" ? button("Duplicar para mim", "training-copy", plan.id) : "") +
        (isActive ? button("Terminar treino", "training-finish", plan.id, "primary", "check") :
            plan.exercises.length && !working ? button("Iniciar treino", "training-start", plan.id, "primary", "training") : "");
    return page(plan.name, ctx.name(subject.id) + " · " + plan.minutes + " min", button("Voltar aos planos", "training-back") + actions) +
        (working && !isActive ? '<div class="callout">Já tens um treino em curso. ' +
            button("Retomar treino", "training-open", working.plan, "quiet") + '</div><br>' : "") +
        (isActive ? '<section class="panel padded workout-progress"><div class="panel-head"><div><h2>Treino em curso</h2>' +
            '<p>' + counted + ' de ' + total + ' séries de trabalho</p></div>' +
            (elapsed ? '<div class="actions rest-control"><strong data-rest-timer role="timer" aria-label="Tempo de descanso"></strong>' +
                button("Saltar descanso", "training-skip-rest") + '</div>' : "") +
            '</div>' + (total ? meter(counted, total) : "") + '</section>' : "") +
        '<div class="stack workout-exercises">' + (plan.exercises.length ? plan.exercises.map((exercise, index) => {
            const name = displayExercise(isActive ? working : null, exercise);
            const video = exerciseVideos.find((entry) => entry.exercise === name);
            const previous = lastSet(ctx.state, subject.id, name, isActive ? working.id : null);
            const logged = entries.filter((entry) => entry.exerciseId === exercise.id).reverse();
            const count = logged.filter((entry) => entry.type !== "Aquecimento").length;
            const key = plan.id + "/" + exercise.id;
            const rows = logged.map((entry, setIndex) => [String(setIndex + 1), e(entry.type), e(entry.reps),
                e(number(entry.load) + " kg"), button("Remover", "training-remove-set", entry.id, "danger")]);
            return '<article class="panel padded workout-exercise"><header class="panel-head"><div class="inline">' +
                '<span class="tile-icon">' + (index + 1) + '</span><div><h2>' + e(name) + '</h2><p>' +
                exercise.sets + ' × ' + exercise.reps + ' · ' + number(exercise.load) + ' kg · ' + exercise.rest + ' s de descanso</p></div></div>' +
                (isActive ? badge(count + "/" + exercise.sets + " séries") : "") +
                '</header>' + (exercise.notes ? '<p class="hint">' + e(exercise.notes) + '</p>' : "") +
                (previous ? '<p class="workout-previous">Última vez · ' + previous.reps + ' rep. × ' + number(previous.load) +
                    ' kg · ' + e(formatDate(previous.date)) + '</p>' : '<p class="workout-previous">Sem registo anterior</p>') +
                (rows.length ? table(["Série", "Tipo", "Repetições", "Carga", ""], rows) : "") +
                '<div class="actions">' + (video ? button("Ver execução", "exercise-video", name, "quiet", "play") : "") +
                (isActive ? button("Registar série", "training-log", key, "primary", "plus") +
                    (exercise.alternative && !logged.length ? button(name === exercise.name ? "Trocar por " + exercise.alternative : "Voltar a " + exercise.name,
                        "training-swap", key) : "") : "") +
                (canEdit && !isActive ? button("Editar exercício", "training-exercise", key) +
                    button("Remover exercício", "training-delete-exercise", key, "danger") : "") + '</div></article>';
        }).join("") : empty("Este plano ainda não tem exercícios.")) + '</div>' +
        (canEdit && !isActive ? '<div class="actions workout-end">' +
            button("Adicionar exercício", "training-exercise", plan.id, "quiet", "plus") + '</div>' : "");
}

function training(ctx, memberView = false) {
    const subject = memberView ? ctx.member : ctx.subject;
    const plans = ctx.state.training.filter((plan) => plan.member === subject?.id);
    const working = activeWorkout(ctx.state, subject?.id);
    const selected = plans.find((plan) => plan.id === ctx.filters.trainingPlan);
    if (selected) return workoutDetail(ctx, subject, selected, working, !memberView || selected.owner === "member");

    const history = ctx.state.workoutSessions.filter((entry) => entry.member === subject?.id && entry.completed)
        .sort((a, b) => b.date.localeCompare(a.date));
    const legacy = ctx.state.sets.filter((entry) => entry.member === subject?.id && !entry.session);
    const records = performance(ctx.state, subject?.id);
    const activeTab = ctx.filters.trainingTab;
    const tabs = ["Planos", "Histórico", "Progresso", "Vídeos"].map((tab) =>
        '<button class="button secondary" type="button" data-action="training-tab" data-id="' + e(tab) +
        '" aria-pressed="' + (activeTab === tab) + '">' + e(tab) + '</button>').join("");
    const historyRows = history.map((entry) => {
        const sets = sessionSets(ctx.state, entry);
        return item(entry.title, formatDate(entry.date) + " · " + sets.length + " séries · " +
            number(workoutVolume(sets)) + " kg de volume", button("Ver sessão", "training-history", entry.id), "training");
    }).join("");
    const progressRows = records.length ? table(["Exercício", "Melhor carga", "Séries", "Volume"], records.map((entry) =>
        [e(entry.name), e(number(entry.max) + " kg"), entry.sets, e(number(entry.volume) + " kg")])) :
        empty("Termina um treino para veres o progresso.");
    const sections = {
        Planos: '<div class="class-grid">' + (plans.map((plan) => routineCard(plan, working)).join("") ||
            empty("Ainda não há planos de treino para este sócio.")) + '</div>',
        Vídeos: workoutVideos(),
        Histórico: panel("Sessões concluídas", historyRows || empty("Ainda não há sessões concluídas.")) +
            (legacy.length ? '<br>' + panel("Registos anteriores", legacy.map((entry) =>
                item(entry.exercise, formatDate(entry.date) + " · " + entry.reps + " repetições",
                    badge(number(entry.load) + " kg"), "training")).join("")) : ""),
        Progresso: panel("Desempenho por exercício", progressRows, "", "Séries de trabalho em sessões concluídas"),
    };
    return page("Treino", memberView && subject ? ctx.name(subject.id) : "Planeia sessões e acompanha a evolução dos sócios.",
        subject ? button(memberView ? "Nova rotina pessoal" : "Novo plano", "training-edit", "", "primary", "plus") : "") +
        (!memberView ? '<div class="filters panel">' + coachSelector(ctx) + '</div><br>' : "") +
        (working ? '<div class="callout workout-resume"><strong>' + e(working.title) + ' · em curso</strong>' +
            button("Retomar treino", "training-open", working.plan, "quiet", "right") + '</div><br>' : "") +
        '<div class="actions day-picker" aria-label="Secções do treino">' + tabs + '</div>' + sections[activeTab];
}

function nutrition(ctx, memberView = false) {
    const subject = memberView ? ctx.member : ctx.subject;
    const meals = ctx.state.nutrition.filter((entry) => entry.member === subject?.id);
    const measurements = ctx.state.measurements.filter((entry) => entry.member === subject?.id).sort((a, b) => b.date.localeCompare(a.date));
    const diary = ctx.state.diary.filter((entry) => entry.member === subject?.id);
    const last = measurements[0];
    const delta = measurements.length > 1 ? last.weight - measurements.at(-1).weight : 0;
    return page("Nutrição", memberView ? "Consulta o plano, regista refeições e acompanha o peso." : "Planos e evolução na área reservada da demonstração.",
        memberView ? button("Registar refeição", "diary", "", "primary", "plus") : button("Adicionar refeição", "meal-edit", "", "primary", "plus")) +
        (!memberView ? '<div class="filters panel">' + coachSelector(ctx) + '</div><br>' +
            (subject ? riskCallout(ctx, subject) + questionnairePanel(ctx, subject) : "") : "") +
        '<div class="split equal">' + panel("Plano alimentar", meals.length ? meals.map((meal) =>
            item(meal.meal + " · " + meal.food, meal.notes, memberView ? "" : button("Editar", "meal-edit", meal.id), "nutrition")).join("") :
            empty("Sem plano alimentar para este sócio.")) +
        panel("Peso e evolução", (last ? '<strong class="metric-value">' + number(last.weight) + " kg</strong><p class='hint'>" +
            (delta > 0 ? "+" : "") + number(delta) + " kg desde o primeiro registo</p>" + measurements.map((entry) =>
                item(formatDate(entry.date), entry.source, badge(number(entry.weight) + " kg"))).join("") : empty("Sem medições.")),
            button("Registar peso", "weight", "", "quiet", "plus")) + "</div>" +
        panel("Diário alimentar", diary.length ? diary.map((entry) =>
            item(entry.meal, formatDate(entry.date) + " · " + entry.food)).join("") : empty("Ainda não há refeições registadas."));
}

function reports(ctx) {
    const attempts = ctx.local("access");
    const count = (type) => attempts.filter((entry) => entry.result === type).length;
    const sales = ctx.local("sales").reduce((sum, sale) => sum + sale.price * sale.quantity, 0);
    const booked = ctx.local("classes").reduce((sum, session) => sum + (session.cancelled ? 0 : session.booked.length), 0);
    const waiting = ctx.local("classes").reduce((sum, session) => sum + (session.cancelled ? 0 : session.wait.length), 0);
    return page("Relatórios", "Indicadores calculados a partir dos registos da demonstração.",
        button("Exportar indicadores", "export", "reports", "primary")) +
        '<div class="metric-grid">' + metric("Entradas", count("Entrada"), "Passagens autorizadas", "door", "green") +
        metric("Recusas", count("Recusada"), "Inclui credenciais inválidas", "door", "orange") +
        metric("Reservas", booked, waiting + " em lista de espera", "calendar") +
        metric("Vendas de loja", money(sales), "Movimentos de caixa", "shop", "blue") + "</div>" +
        '<div class="split">' + panel("Afluência de exemplo", chart(ctx.filters.period)) + panel("Registo de atividade", activity(ctx, 15)) + "</div>";
}

function brandControl(ctx) {
    const current = ctx.state.settings.brand ?? "blue";
    return '<div class="theme-choice" role="group" aria-label="Cor principal">' + Object.entries(brandHues).map(([id, [label]]) =>
        '<button type="button" class="button secondary brand-swatch" data-action="brand" data-id="' + id + '" aria-pressed="' + (current === id) + '">' +
        '<span class="swatch swatch-' + id + '" aria-hidden="true"></span>' + label + '</button>').join("") + '</div>';
}

export function themeControl(ctx) {
    const options = [["light", "Claro"], ["dark", "Escuro"], ["system", "Sistema"]];
    return '<div class="theme-choice" role="group" aria-label="Tema da aplicação">' + options.map(([value, label]) =>
        '<button type="button" class="button ' + (ctx.theme === value ? "primary" : "secondary") + '" data-action="theme" data-id="' + value +
        '" aria-pressed="' + (ctx.theme === value) + '">' + label + '</button>').join("") + '</div>';
}

function settings(ctx) {
    return page("Definições", "Unidades, funcionamento do leitor e dados da demonstração.") +
        panel("Aparência", item("Tema", "Claro, escuro ou igual ao sistema do dispositivo.", themeControl(ctx), "settings")) + "<br>" +
        '<div class="split equal">' + panel("Unidades", Object.entries(units).map(([id, unit]) =>
            item(unit.name, unit.description + " · Lotação " + unit.capacity, ctx.state.unit === id ? badge("Selecionada") :
                button("Mudar unidade", "unit", id), "door")).join("")) +
        panel("Controlos da demonstração",
            item("Leitor sem rede", "Simula a continuidade de acessos e a respetiva indicação no histórico.",
                button(ctx.state.settings.offline ? "Voltar a ligar" : "Simular offline", "offline", "", "quiet"), "door") +
            item("Marketing", "Afeta o número de destinatários da simulação de envio.", button(ctx.state.settings.marketing ?
                "Pausar envios" : "Ativar envios", "marketing"), "megaphone") +
            item("Dados locais", "Repõe o cenário inicial e remove as alterações feitas neste navegador.",
                button("Repor demonstração", "reset", "", "danger"), "settings")) + "</div>" +
        panel("Integrações representadas", ["Leitor / torniquete", "Débito direto / MB WAY / Multibanco", "Emissor fiscal", "E-mail / notificações"].map((name) =>
            item(name, "Execução local com dados fictícios", badge("Simulada"))).join(""));
}

const catalogRoutes = ["settings", "crm", "members", "payments", "access", "classes", "team", "app", "training",
    "nutrition", "campaigns", "shop", "reports", "settings", "settings", "catalog"];

function catalog(ctx) {
    let sections = ctx.catalog;
    const query = ctx.filters.catalog.toLocaleLowerCase("pt").trim();
    if (query) {
        sections = sections.map((section) => ({ ...section, items: section.items.filter((entry) =>
            (section.title + " " + entry.title + " " + entry.detail).toLocaleLowerCase("pt").includes(query)) })).filter((section) => section.items.length);
    }
    return page("Catálogo funcional", "Consulta os requisitos da pesquisa e abre o módulo demonstrável associado.") +
        '<div class="callout">O catálogo apresenta o âmbito estudado. As áreas com módulo têm fluxos simulados (estado "Simulado"); as restantes estão ainda "Por simular". Nada aqui está ligado a sistemas reais.</div><br>' +
        '<div class="catalog-controls"><input aria-label="Pesquisar catálogo" data-control="catalog" placeholder="Pesquisar, por exemplo, lista de espera" value="' +
        e(ctx.filters.catalog) + '"></div><div class="stack">' +
        (sections.length ? sections.map((section) => panel(section.title, section.items.map((entry) =>
            '<details><summary>' + e(entry.title) + '</summary><p>' + e(entry.detail) + '</p></details>').join(""),
            section.id < 16 ? link("Abrir módulo", catalogRoutes[section.id - 1], "quiet", "right") : "", section.items.length + " requisitos · " + (section.id < 16 ? "Simulado" : "Por simular"))).join("") :
            empty(ctx.catalog.length ? "Nenhum requisito corresponde à pesquisa." : "A carregar o catálogo funcional…")) + "</div>";
}

function newsImage(post) {
    const source = /^\.\/news-(pilates|strength|nutrition)\.webp$/.test(post.photo) ||
        /^data:image\/(?:jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(post.photo) ? post.photo : "";
    return source ? '<img src="' + e(source) + '" alt="' + e(post.alt || "") + '" width="764" height="509" loading="lazy">' : "";
}

function newsCards(ctx, editor = false, carousel = false) {
    const posts = ctx.local("news").filter((post) => editor || post.status === "Publicado")
        .sort((a, b) => (b.published ?? "").localeCompare(a.published ?? ""));
    if (!posts.length) return empty("Ainda não há novidades publicadas nesta unidade.");
    const cards = posts.map((post) =>
        '<article class="panel news-card">' + newsImage(post) +
        '<div class="news-copy"><div class="inline">' + badge(post.category) +
        (editor ? badge(post.status) : "") +
        (post.published ? '<small>' + e(formatDate(post.published.slice(0, 10))) + '</small>' : "") +
        '</div><h3>' + e(post.title) + '</h3><p>' + e(post.content) + '</p>' +
        (editor ? '<div class="actions">' + button("Editar", "news-edit", post.id) +
            (post.status === "Publicado" ? button("Retirar da app", "news-visibility", post.id) :
                button("Publicar", "news-visibility", post.id, "quiet")) + '</div>' : "") + '</div></article>'
    ).join("");
    if (!carousel) return '<div class="news-grid">' + cards + '</div>';
    return '<div class="news-carousel"><div class="news-grid news-rail" id="app-news-rail" data-news-rail aria-label="Publicações" tabindex="0">' +
        cards + '</div>' + (posts.length > 1 ? '<div class="news-controls"><button type="button" class="button secondary" data-action="news-step" data-id="-1" aria-controls="app-news-rail" aria-label="Novidade anterior" disabled>‹</button>' +
        '<span class="news-position" data-news-position aria-live="polite">1 de ' + posts.length + '</span>' +
        '<button type="button" class="button secondary" data-action="news-step" data-id="1" aria-controls="app-news-rail" aria-label="Novidade seguinte">›</button></div>' : '') + '</div>';
}

function news(ctx) {
    return page("Novidades", "Publica imagens e atualizações no início da app dos sócios.",
        button("Nova publicação", "news-edit", "", "primary", "plus")) + newsCards(ctx, true);
}

function appConsultations(ctx) {
    return page("Consultas", "A tua agenda de nutrição nesta unidade.", button("Marcar sessão", "appointment", "", "primary", "plus")) +
        panel("Marcações", appointments(ctx, false, "Nutrição"));
}

const memberNav = [
    ["app", "Início", "dashboard"], ["app-agenda", "Agenda", "calendar"], ["app-training", "Treino", "training"],
    ["app-nutrition", "Nutrição", "nutrition"], ["app-account", "Conta", "people"],
];
const studentsTab = ["app-students", "Alunos", "people"];
const professionalNav = {
    trainer: [memberNav[0], studentsTab, memberNav[1], memberNav[2], memberNav[4]],
    nutritionist: [memberNav[0], ["app-consultas", "Consultas", "calendar"], memberNav[3], memberNav[4]],
    manager: [memberNav[0], studentsTab, memberNav[1], ["app-news", "Novidades", "book"], memberNav[4]],
};

export function allowedMobileRoute(role, route) {
    return (professionalNav[role] ?? memberNav).some(([target]) => target === route);
}

function appShortcuts(items) {
    return '<nav class="app-shortcuts" aria-label="Atalhos">' + items.map(([route, label, symbol]) =>
        '<a href="#' + e(route) + '"><span class="shortcut-icon">' + icon(symbol, 21) +
        '</span><strong>' + e(label) + '</strong>' + icon("right", 14) + '</a>').join("") + '</nav>';
}

function memberWeek(ctx) {
    const id = ctx.member?.id;
    const complete = ctx.state.workoutSessions.filter((session) => session.member === id && session.completed);
    const end = new Date([demoDay, ...complete.map((session) => session.date)].sort().at(-1) + "T12:00:00");
    const days = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(end);
        date.setDate(end.getDate() - 6 + index);
        const key = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        return { date: key, count: complete.filter((session) => session.date === key).length };
    });
    const total = days.reduce((sum, day) => sum + day.count, 0);
    const goal = ctx.state.weeklyGoals?.[id] ?? 3;
    const target = badge(total >= goal ? "Meta atingida" : "Meta: " + goal + " treinos");
    const meterValue = Math.min(1, total / goal);
    const bars = days.map((day) => '<li aria-label="' + e(formatDate(day.date) + ": " + day.count + " treinos") +
        '"><span class="week-day-bar' + (day.count ? ' is-active' : '') + '" aria-hidden="true"></span><small>' +
        e(formatDate(day.date, { weekday: "short" }).replace(/[.-]/g, "")) + '</small></li>').join("");
    return '<section class="panel app-week"><header class="panel-head"><div><h2>Ritmo de treino</h2><p>' + e(formatDate(days[0].date)) + ' a ' +
        e(formatDate(days.at(-1).date)) + '</p></div>' + button("Editar meta", "app-goal", "", "secondary") +
        '</header><div class="week-summary"><strong>' + total + '<small> / ' + goal + '</small></strong>' + target +
        '</div><div class="week-progress" role="progressbar" aria-label="Meta de treinos" aria-valuenow="' +
        Math.min(total, goal) + '" aria-valuemin="0" aria-valuemax="' + goal +
        '"><span style="--progress:' + meterValue + '"></span></div><ol class="week-days">' + bars + '</ol></section>';
}

function appHero(eyebrow, name, subtitle, actions = "", photo = "ginasio") {
    return '<section class="banner app-hero hero-' + e(photo) + '"><div><p class="overline">' + e(eyebrow) + '</p><h1>Olá, ' + e(name) +
        '</h1><p>' + e(subtitle) + '</p><div class="actions">' + actions + '</div></div></section>';
}

const pendingForMember = (ctx) => memberQuestionnaires(ctx, ctx.member).filter((entry) => entry.status === "Pendente");

function appHome(ctx) {
    const { state, member } = ctx;
    const role = roles[state.role];
    const location = units[state.unit].name;
    const name = (ctx.profile?.name ?? role.name).split(" ")[0];
    if (state.role !== "member") {
        const nutritionist = state.role === "nutritionist";
        const manager = state.role === "manager";
        const shortcuts = nutritionist ? [["app-consultas", "Consultas", "calendar"], ["app-nutrition", "Nutrição", "nutrition"], ["app-account", "Conta", "people"]] :
            manager ? [["app-students", "Alunos", "people"], ["app-agenda", "Agenda", "calendar"], ["app-news", "Novidades", "book"]] :
            [["app-students", "Alunos", "people"], ["app-agenda", "Agenda", "calendar"], ["app-training", "Treino", "training"]];
        return '<div class="app-home">' + appHero(role.title, name, location) + appShortcuts(shortcuts) +
            (manager ? '<div class="split equal app-home-split">' + panel("Operação", item("Ocupação",
                state.inside[state.unit].length + " de " + units[state.unit].capacity + " lugares", link("Receção", "access", "quiet"), "door") +
                item("Pagamentos falhados", String(ctx.scopedDues.filter((due) => due.status === "Falhado").length), link("Pagamentos", "payments", "quiet"), "finance") +
                item("Aulas de hoje", String(ctx.local("classes").filter((entry) => entry.date === demoDay && !entry.cancelled).length),
                    link("Agenda", "app-agenda", "quiet"), "calendar")) +
                panel("Atividade recente", activity(ctx)) + "</div>" +
                panel("Novidades do ginásio", newsCards(ctx), link("Gerir novidades", "app-news", "quiet")) :
            panel(nutritionist ? "Consultas" : "Sessões de treino pessoal",
                ctx.local("appointments").filter((entry) => entry.type === (nutritionist ? "Nutrição" : "Treino pessoal")).map((entry) =>
                item(ctx.name(entry.member), formatDate(entry.date) + " · " + entry.time, badge(entry.status), "calendar")).join("") ||
                empty("Sem sessões nesta unidade."), button("Marcar sessão", "appointment", "", "quiet"))) + '</div>';
    }
    const next = ctx.local("classes").filter((session) => !session.cancelled && session.booked.includes(member?.id))
        .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
    const due = ctx.scopedDues.find((entry) => entry.member === member?.id && entry.status === "Falhado");
    const active = activeWorkout(state, member?.id);
    const pass = member ? button("Entrar no ginásio", "pass", member.id, "primary", "door") : "";
    const workout = active ? button("Retomar treino", "app-resume", active.plan, "secondary", "training") :
        link("Ver os meus treinos", "app-training", "secondary", "training");
    return '<div class="app-home">' + appHero(location, name, member ? "Sócio n.º " + member.number : "Bem-vindo ao ginásio", pass + workout) +
        appShortcuts([["app-agenda", "Marcar aula", "calendar"], ["app-training", "Treinos", "training"], ["app-nutrition", "Nutrição", "nutrition"]]) +
        '<section class="app-news-feed" aria-label="Últimas novidades"><h2>Novidades do ginásio</h2>' + newsCards(ctx, false, true) + '</section>' +
        (pendingForMember(ctx).length ? '<div class="callout"><div class="inline"><strong>' +
            (pendingForMember(ctx).length === 1 ? "Tens 1 questionário por preencher" : "Tens " + pendingForMember(ctx).length + " questionários por preencher") +
            '</strong>' + button("Preencher", "questionnaire-fill", pendingForMember(ctx)[0].id, "quiet") + '</div></div>' : "") +
        (due ? '<div class="callout warning"><div class="inline"><strong>Quota por regularizar · ' + money(due.value) + "</strong>" +
        button("Regularizar", "pay", due.id, "quiet") + '</div></div>' : "") +
        (member ? panel("Notificações", (state.notifications ?? []).filter((entry) => entry.member === member.id).slice(0, 4).map((entry) =>
            item(entry.text, formatDate(entry.time.slice(0, 10)), "", "calendar")).join("") || empty("Sem notificações."),
            "", "Simuladas") : "") +
        '<div class="split equal app-home-split">' + (member ? memberWeek(ctx) : '') +
        panel("Próxima aula", next ? item(next.name, formatDate(next.date) + " · " + next.time + " · " + next.room, badge("Reservada"), "calendar") :
            empty("Ainda não tens aulas marcadas."), link("Ver agenda", "app-agenda", "quiet", "right")) + '</div></div>';
}

function appAccount(ctx) {
    const { member, profile, state } = ctx;
    const canEdit = profile ? button("Editar perfil", "profile-edit", "", "primary", "people") : "";
    const profileCard = panel("Dados pessoais", profile ?
        item(state.role === "member" ? memberLabel(profile) : profile.name,
            profile.email + " · " + (profile.phone || "Sem número de telemóvel"), badge(roles[state.role].title), "people") :
        empty("Sem perfil disponível para esta unidade."));
    const appearance = panel("Aparência", item("Tema", "Claro, escuro ou igual ao sistema.", themeControl(ctx), "settings"));
    const brand = state.role === "manager" ? panel("Cor da marca", item("Cor principal", "Só a gestão pode alterar. Aplica-se a toda a app e à gestão web.", brandControl(ctx), "settings")) : "";
    if (state.role !== "member") return page("A minha conta", units[state.unit].name, canEdit) + profileCard + appearance + brand +
        '<div class="panel padded">' + button("Sair", "logout", "", "secondary") + '</div>';
    const dues = ctx.scopedDues.filter((due) => due.member === member?.id).sort((a, b) => b.date.localeCompare(a.date));
    const accounts = options(ctx.local("members").map((person) => [person.id, memberLabel(person)]), member?.id);
    return page("A minha conta", "Dados pessoais, adesão e pagamentos.", canEdit) +
        '<div class="stack">' + profileCard + appearance +
        panel("Adesão", member ? item("Plano " + member.plan, units[state.unit].name + " · Sócio n.º " + member.number,
            badge(member.status), "people") : empty("Sem adesão.")) +
        panel("Quotas e documentos", dues.length ? dues.map((due) => item(money(due.value), formatDate(due.date) + " · " + due.method,
            '<div class="actions">' + badge(due.status) + (due.document ? button(due.credit ? "Nota de crédito" : "Documento", "document", due.id) :
                button("Regularizar", "pay", due.id, "quiet")) + "</div>", "finance")).join("") : empty("Sem quotas registadas.")) +
        panel("Questionários", memberQuestionnaires(ctx, member).map((entry) => {
            const model = template(entry.template);
            const done = entry.status === "Respondido";
            return item(model.title, done ? "Respondido a " + formatDate(entry.answeredAt) : sentLabel(entry), '<div class="actions">' + badge(entry.status) +
                (done ? button("Ver respostas", "questionnaire-view", entry.id, "quiet") : button("Preencher", "questionnaire-fill", entry.id, "primary")) + '</div>', "book");
        }).join("") || empty("Não tens questionários."), "", "Pedidos pelo teu PT e pela nutricionista") +
        panel("Acesso", member ? item("Passe de entrada", "Credencial " + member.chip, button("Mostrar passe", "pass", member.id, "quiet"), "door") : empty("Sem credencial.")) +
        '<div class="panel padded mobile-member-picker"><label class="inline"><span>Conta de sócio da demo</span>' +
        '<select data-control="mobileMember" aria-label="Conta de sócio">' + accounts + '</select></label></div>' +
        '<div class="panel padded">' + button("Sair", "logout", "", "secondary") + '</div></div>';
}

function mobileShell(ctx, content) {
    const { state, route } = ctx;
    return '<div class="mobile-shell"><header class="mobile-top"><div class="mobile-top-inner">' + brand("app") +
        '<label><span class="visually-hidden">Perfil da app</span><select data-control="role" aria-label="Perfil da app">' +
        options(Object.entries(roles).map(([id, role]) => [id, role.title]), state.role) + '</select></label>' +
        '<a href="#overview" class="button secondary mobile-backoffice" aria-label="Gestão web">' +
        icon("dashboard", 15) + '<span>Gestão web</span></a></div></header><main class="mobile-main app-screen" id="content" tabindex="-1">' + content +
        '</main><nav class="app-nav" aria-label="Navegação da app">' +
        navigation(professionalNav[state.role] ?? memberNav, route, "app-tab") + '</nav></div>';
}

function loginScreen(ctx) {
    const quick = ctx.accounts.filter((account) => ["m1", "m2", "s2", "s3", "s1"].includes(account.id)).map((account) =>
        '<button type="button" class="button secondary" data-action="demo-login" data-id="' + e(account.id) + '">' +
        e(account.name.split(" ")[0] + " · " + (account.role === "member" ? "Sócio" : roles[account.role].title)) + '</button>').join("");
    return '<div class="mobile-shell"><main class="mobile-main login-screen" id="content" tabindex="-1">' +
        '<div class="login-brand">' + brand("app") + '</div>' +
        '<section class="panel padded login-card"><p class="overline">Bem-vindo</p><h1>Entrar na app</h1>' +
        '<p class="hint">Depois de entrares, o telemóvel serve de chip: encosta-o ao leitor e entras no ginásio.</p>' +
        '<form class="fields" data-form="login" data-id="">' +
        field("Email", input("email", "mariana@example.test", "email", 'required autocomplete="username" maxlength="120"')) +
        field("Palavra-passe", input("password", "", "password", 'required autocomplete="current-password" maxlength="80"')) +
        '<p class="form-error" role="alert"></p><button class="button primary" type="submit">' + icon("door") + 'Entrar</button></form>' +
        '<p class="hint">Demonstração: a palavra-passe é <strong>' + e(ctx.demoPassword) + '</strong>.</p></section>' +
        '<section class="panel padded login-card"><h2>Só quero entrar no ginásio</h2><p class="hint">Sem fazer login: mostra o passe do telemóvel e encosta-o ao leitor.</p>' +
        button("Passar o telemóvel no leitor", "pass", ctx.state.mobileMembers?.[ctx.state.unit] ?? "m1", "primary", "door") + '</section>' +
        '<section class="login-quick"><h2>Entrada rápida na demo</h2><div class="actions">' + quick + '</div></section>' +
        '<a href="#overview" class="button quiet login-back">' + icon("dashboard", 15) + 'Gestão web</a></main></div>';
}

export function view(ctx) {
    if (ctx.login) return loginScreen(ctx);
    const mobile = {
        app: appHome, "app-agenda": () => agenda(ctx, true),
        "app-training": () => training(ctx, ctx.state.role === "member"),
        "app-nutrition": () => nutrition(ctx, ctx.state.role === "member"), "app-account": appAccount,
        "app-news": news, "app-consultas": appConsultations, "app-students": students,
    };
    if (mobile[ctx.route]) return mobileShell(ctx, mobile[ctx.route](ctx));
    const sections = {
        overview, members, access, classes: agenda, payments, crm, campaigns, shop,
        team, students, training, nutrition, reports, settings, catalog, news,
    };
    return backoffice(ctx, (sections[ctx.route] ?? overview)(ctx));
}
