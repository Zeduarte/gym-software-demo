export const workoutCategories = ["Força", "Hipertrofia", "Resistência", "Mobilidade", "Treino livre"];
export const seriesTypes = ["Normal", "Aquecimento", "Drop set"];

export function activeWorkout(state, member) {
    return state.workoutSessions.find((session) => session.member === member && !session.completed);
}

export function sessionSets(state, session, exerciseId) {
    if (!session) return [];
    return state.sets.filter((entry) => entry.session === session.id && (!exerciseId || entry.exerciseId === exerciseId));
}

export function lastSet(state, member, name, currentSession) {
    const sessions = new Map(state.workoutSessions.map((session) => [session.id, session]));
    return state.sets.filter((entry) =>
        entry.member === member && entry.exercise === name && entry.session !== currentSession &&
        (!entry.session || sessions.get(entry.session)?.completed) && entry.type !== "Aquecimento")
        .sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function workoutVolume(entries) {
    return entries.reduce((sum, entry) => sum + entry.reps * entry.load, 0);
}

export function displayExercise(session, exercise) {
    return session?.substitutions?.[exercise.id] ?? exercise.name;
}

export function performance(state, member) {
    const records = new Map();
    const finished = new Set(state.workoutSessions.filter((session) => session.completed).map((session) => session.id));
    for (const entry of state.sets) {
        if (entry.member !== member || entry.type === "Aquecimento" || (entry.session && !finished.has(entry.session))) continue;
        const current = records.get(entry.exercise) ?? { name: entry.exercise, max: 0, sets: 0, volume: 0 };
        current.max = Math.max(current.max, entry.load);
        current.sets++;
        current.volume += entry.load * entry.reps;
        records.set(entry.exercise, current);
    }
    return [...records.values()].sort((a, b) => b.max - a.max);
}
