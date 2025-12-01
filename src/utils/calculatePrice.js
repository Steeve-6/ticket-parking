/**
 * Calcule la durée en minutes entre deux dates.
 */
export const calculateDuration = (entryTime, exitTime) => {
  const entry = new Date(entryTime);
  const exit = new Date(exitTime);
  const durationMs = exit - entry; // Différence en millisecondes
  return Math.floor(durationMs / 60000); // Conversion en minutes
};

/**
 * Formate une durée en minutes en une chaîne lisible (ex: "2h 30min").
 */
export const formatDuration = (minutes) => {
  if (minutes <= 0) return '0min';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}min`;
  if (hours > 0) return `${hours}h`;
  return `${mins}min`;
};

/**
 * Calcule le montant à payer.
 * Toute heure commencée est due.
 */
export const calculatePrice = (entryTime, exitTime, pricePerHour) => {
  const durationMinutes = calculateDuration(entryTime, exitTime);
  const hours = Math.ceil(durationMinutes / 60);
  return hours * pricePerHour;
};

/**
 * Formate une date en heure lisible (ex: "14h20").
 */
export const formatTime = (dateString) => {
  const date = new Date(dateString);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}h${minutes}`;
};

/**
 * Renvoie la date et l'heure actuelle au format "YYYY-MM-DD HH:MM:SS".
 */
export const getCurrentDateTime = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
};
