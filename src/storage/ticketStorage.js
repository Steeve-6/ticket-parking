// Ticket Storage Logic
import AsyncStorage from '@react-native-async-storage/async-storage';

// Clés uniques pour stockage
const ACTIVE_TICKETS_KEY = '@ticket_parking:active_tickets';
const HISTORY_TICKETS_KEY = '@ticket_parking:history_tickets';

// ------------------ ACTIFS ------------------ //
export const getActiveTickets = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(ACTIVE_TICKETS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Erreur de récupération (actifs):', e);
    return [];
  }
};

export const saveActiveTickets = async (tickets) => {
  try {
    const jsonValue = JSON.stringify(tickets);
    await AsyncStorage.setItem(ACTIVE_TICKETS_KEY, jsonValue);
    return true;
  } catch (e) {
    console.error('Erreur de sauvegarde (actifs):', e);
    return false;
  }
};

// ------------------ HISTORIQUE ------------------ //
export const getHistoryTickets = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(HISTORY_TICKETS_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Erreur de récupération (historique):', e);
    return [];
  }
};

export const saveHistoryTickets = async (tickets) => {
  try {
    const jsonValue = JSON.stringify(tickets);
    await AsyncStorage.setItem(HISTORY_TICKETS_KEY, jsonValue);
    return true;
  } catch (e) {
    console.error('Erreur de sauvegarde (historique):', e);
    return false;
  }
};

// ------------------ AJOUTER UN TICKET ACTIF ------------------ //
export const addTicket = async (ticket) => {
  const tickets = await getActiveTickets();
  tickets.push(ticket);
  return await saveActiveTickets(tickets);
};

// ------------------ CLÔTURER UN TICKET ------------------ //
export const closeTicket = async (ticketId, exitTime, totalAmount) => {
  try {
    const activeTickets = await getActiveTickets();
    const ticketIndex = activeTickets.findIndex(t => t.id === ticketId);
    if (ticketIndex === -1) return false;

    const closedTicket = {
      ...activeTickets[ticketIndex],
      exitTime,
      totalAmount,
      status: 'closed',
    };

    // Retirer le ticket des actifs
    activeTickets.splice(ticketIndex, 1);
    await saveActiveTickets(activeTickets);

    // Ajouter le ticket à l'historique
    const historyTickets = await getHistoryTickets();
    historyTickets.push(closedTicket);
    await saveHistoryTickets(historyTickets);

    return true;
  } catch (e) {
    console.error('Erreur de clôture:', e);
    return false;
  }
};

// ------------------ SUPPRIMER UN TICKET HISTORIQUE ------------------ //
export const deleteHistoryTicket = async (ticketId) => {
  const historyTickets = await getHistoryTickets();
  const filteredTickets = historyTickets.filter(t => t.id !== ticketId);
  return await saveHistoryTickets(filteredTickets);
};

// ------------------ RÉCUPÉRER UN TICKET PAR ID (ACTIF) ------------------ //
export const getTicketById = async (ticketId) => {
  const tickets = await getActiveTickets();
  return tickets.find(t => t.id === ticketId) || null;
};
