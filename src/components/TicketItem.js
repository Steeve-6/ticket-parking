// Ticket Item Component 
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { formatTime, formatDuration, calculateDuration } from '../utils/calculatePrice';
 
/**
 * @param {object} ticket - L'objet ticket à afficher.
 * @param {function} onPress - La fonction à appeler au clic.
 * @param {boolean} isHistory - Un booléen pour adapter l'affichage (ex: cacher le badge "En cours").
 */
const TicketItem = ({ ticket, onPress, isHistory = false }) => {
  // Calcul de la durée en temps réel pour les tickets actifs
  let durationText = '';
  if (!isHistory) {
    const now = new Date().toISOString();
    const durationMinutes = calculateDuration(ticket.entryTime, now);
    durationText = formatDuration(durationMinutes);
  } else {
    // Pour l'historique, on calcule la durée finale
    const durationMinutes = calculateDuration(ticket.entryTime, ticket.exitTime);
    durationText = formatDuration(durationMinutes);
  }
 
  return (
    // `TouchableOpacity` est une `View` qui réagit au toucher avec un effet d'opacité.
    <TouchableOpacity 
      style={[
        styles.container,
        isHistory && styles.historyContainer // Applique un style conditionnel
      ]} 
      onPress={onPress}
      disabled={isHistory} // On ne peut pas cliquer sur un ticket de l'historique
    >
      <View style={styles.header}>
        <Text style={styles.parkingName}>{ticket.parkingName}</Text>
        {/* Affiche le montant seulement pour l'historique */}
        {isHistory && (
          <Text style={styles.amount}>{ticket.totalAmount} FCFA</Text>
        )}
      </View>
      
      {/* ... autres informations ... */}
 
      {/* Affiche le badge "En cours" seulement pour les tickets actifs */}
      {!isHistory && (
        <View style={styles.footer}>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>En cours</Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};
 
const styles = StyleSheet.create({ /* ... */ });
 
export default TicketItem;
