export const isAdmin = (actor) => actor.role === 'admin';
export const isSelfOrAdmin = (actor, id) => isAdmin(actor) || actor.id === id;
