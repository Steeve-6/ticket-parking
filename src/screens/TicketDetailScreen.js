// TicketDetailScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView, SafeAreaView 
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { getTicketById, closeTicket } from '../storage/ticketStorage';
import { formatDuration, calculateDuration, calculatePrice, getCurrentDateTime, formatTime } from '../utils/calculatePrice';

const TicketDetailScreen = ({ route, navigation }) => {
  const { ticketId } = route.params;
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(getCurrentDateTime());
  const [durationMinutes, setDurationMinutes] = useState(0);
  const [currentAmount, setCurrentAmount] = useState(0);

  // --- Charger le ticket ---
  const loadTicket = async () => {
    setLoading(true);
    try {
      const t = await getTicketById(ticketId);
      if (!t) {
        Alert.alert('Erreur', 'Ticket introuvable');
        navigation.goBack();
        return;
      }
      if (!t.entryTime) t.entryTime = getCurrentDateTime();
      if (!t.pricePerHour) t.pricePerHour = 0;
      setTicket(t);

      // Initialiser les valeurs dynamiques
      const initialDuration = calculateDuration(t.entryTime, getCurrentDateTime());
      setDurationMinutes(initialDuration);
      setCurrentAmount(calculatePrice(t.entryTime, getCurrentDateTime(), t.pricePerHour));
    } catch (e) {
      console.error('Erreur loadTicket:', e);
      Alert.alert('Erreur', 'Impossible de charger le ticket');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTicket(); }, []);

  // --- Chrono dynamique ---
  useEffect(() => {
    const interval = setInterval(() => {
      const now = getCurrentDateTime();
      setCurrentTime(now);
      if (ticket) {
        const dur = calculateDuration(ticket.entryTime, now);
        setDurationMinutes(dur);
        setCurrentAmount(calculatePrice(ticket.entryTime, now, ticket.pricePerHour));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [ticket]);

  // --- Clôturer le ticket ---
  const handleCloseTicket = () => {
    if (!ticket) return;
    const exitTime = getCurrentDateTime();
    const totalAmount = calculatePrice(ticket.entryTime, exitTime, ticket.pricePerHour);

    Alert.alert(
      'Clôturer le ticket',
      `Montant à payer : ${totalAmount} FCFA. Confirmer ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Clôturer',
          onPress: async () => {
            const success = await closeTicket(ticketId, exitTime, totalAmount);
            if (success) {
              Alert.alert('Succès', 'Le ticket a été clôturé', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } else {
              Alert.alert('Erreur', 'Impossible de clôturer le ticket');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loaderText}>Chargement…</Text>
      </View>
    );
  }

  if (!ticket) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Détail Ticket</Text>

        {/* QR Code stylisé */}
        <View style={styles.qrContainer}>
          <QRCode 
            value={ticket.id.toString()}
            size={180}
            color="#3B82F6"
            backgroundColor="#fff"
          />
          <Text style={styles.qrLabel}>Présentez ce QR Code à l’entrée</Text>
        </View>

        {/* Infos ticket */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons name="parking" size={24} color="#3B82F6" />
            <Text style={styles.infoLabel}>Parking :</Text>
            <Text style={styles.infoValue}>{ticket.parkingName}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="enter-outline" size={22} color="#10B981" />
            <Text style={styles.infoLabel}>Entrée :</Text>
            <Text style={styles.infoValue}>{formatTime(ticket.entryTime)}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={22} color="#64748B" />
            <Text style={styles.infoLabel}>Maintenant :</Text>
            <Text style={styles.infoValue}>{formatTime(currentTime)}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="timer-outline" size={22} color="#F59E0B" />
            <Text style={styles.infoLabel}>Durée :</Text>
            <Text style={styles.infoValue}>{formatDuration(durationMinutes)}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="cash-outline" size={22} color="#E63946" />
            <Text style={styles.infoLabel}>Montant :</Text>
            <Text style={styles.infoValue}>{currentAmount} FCFA</Text>
          </View>
        </View>

        {ticket.status !== 'closed' && (
          <TouchableOpacity style={styles.closeButton} onPress={handleCloseTicket}>
            <Ionicons name="checkmark-circle-outline" size={24} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.closeButtonText}>Clôturer Ticket</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F8FA' },
  container: { padding: 20, alignItems: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 20 },

  qrContainer: {
    marginBottom: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E0F2FE',
    padding: 25,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  qrLabel: { marginTop: 10, fontSize: 14, fontWeight: '600', color: '#1E293B' },

  infoCard: {
    backgroundColor: '#fff',
    width: '100%',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    marginBottom: 30,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  infoLabel: { fontSize: 16, fontWeight: '600', color: '#64748B', marginLeft: 8 },
  infoValue: { fontSize: 18, fontWeight: 'bold', color: '#1E293B', marginLeft: 8 },

  closeButton: {
    flexDirection: 'row',
    backgroundColor: '#3B82F6',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 20,
  },
  closeButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

  loaderContainer: { flex:1, alignItems:'center', justifyContent:'center' },
  loaderText: { marginTop: 10, fontSize: 16, color: '#334155' },
});

export default TicketDetailScreen;
