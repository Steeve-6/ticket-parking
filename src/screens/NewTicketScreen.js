// NewTicketScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { addTicket, getActiveTickets } from '../storage/ticketStorage';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

export const getCurrentDateTime = () => new Date().toISOString();

const NewTicketScreen = ({ navigation }) => {
  const [parkingName, setParkingName] = useState('');
  const [pricePerHour, setPricePerHour] = useState('50');
  const [entryTime, setEntryTime] = useState(getCurrentDateTime());
  const [useCurrentTime, setUseCurrentTime] = useState(true);
  const [showQRCode, setShowQRCode] = useState(false);
  const [ticketId, setTicketId] = useState('');

  const handleSave = async () => {
    if (!parkingName.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer le nom du parking');
      return;
    }

    const newTicket = {
      id: uuidv4(),
      parkingName: parkingName.trim(),
      entryTime: useCurrentTime ? getCurrentDateTime() : entryTime,
      pricePerHour: parseInt(pricePerHour),
      status: 'active',
      exitTime: null,
      totalAmount: null,
    };

    const success = await addTicket(newTicket);

    if (success) {
      const tickets = await getActiveTickets();
      console.log('Tickets actuels après ajout:', tickets);

      // Afficher le QR Code après création
      setTicketId(newTicket.id);
      setShowQRCode(true);

      Alert.alert('Ticket créé', 'Le ticket a été créé avec succès');
    } else {
      Alert.alert('Erreur', 'Impossible de créer le ticket. Réessayez.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <Ionicons name="ticket-outline" size={36} color="#fff" />
        <Text style={styles.headerTitle}>Nouveau Ticket</Text>
        <Text style={styles.headerSubtitle}>Créer un ticket de stationnement</Text>
      </View>

      {/* FORMULAIRE */}
      <View style={styles.formCard}>
        <View style={styles.inputWrapper}>
          <Ionicons name="business-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Nom du parking"
            placeholderTextColor="#9CA3AF"
            value={parkingName}
            onChangeText={setParkingName}
          />
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons name="cash-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Prix par heure (FCFA)"
            keyboardType="numeric"
            value={pricePerHour}
            onChangeText={setPricePerHour}
          />
        </View>

        <View style={styles.switchContainer}>
          <Ionicons name="time-outline" size={20} color="#9CA3AF" style={{ marginRight: 8 }} />
          <Text style={styles.switchLabel}>Utiliser l'heure actuelle</Text>
          <Switch
            value={useCurrentTime}
            onValueChange={setUseCurrentTime}
            thumbColor={useCurrentTime ? "#3B82F6" : "#f4f3f4"}
            trackColor={{ true: "#93C5FD", false: "#d1d5db" }}
          />
        </View>

        {!useCurrentTime && (
          <View style={styles.inputWrapper}>
            <Ionicons name="calendar-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Heure d'entrée (YYYY-MM-DD HH:MM:SS)"
              value={entryTime}
              onChangeText={setEntryTime}
            />
          </View>
        )}

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Ionicons name="checkmark-circle-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.saveButtonText}>Créer le ticket</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="close-circle-outline" size={20} color="#1E293B" style={{ marginRight: 8 }} />
          <Text style={styles.cancelButtonText}>Annuler</Text>
        </TouchableOpacity>

        {/* QR Code */}
        {showQRCode && (
          <View style={styles.qrContainer}>
            <Text style={styles.qrLabel}>Votre QR Code :</Text>
            <QRCode value={ticketId} size={200} />
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingBottom: 30, backgroundColor: '#F1F5F9' },
  header: {
    backgroundColor: "#3B82F6",
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  headerTitle: { fontSize: 26, fontWeight: "700", color: "#fff", marginTop: 8 },
  headerSubtitle: { fontSize: 14, color: "#E0E7FF", marginTop: 4 },

  formCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  label: { fontSize: 15, fontWeight: "600", color: "#334155", marginBottom: 6, marginTop: 12 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  inputIcon: { marginRight: 8 },
  input: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: "#1E293B",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  switchContainer: { marginTop: 16, marginBottom: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  switchLabel: { fontSize: 15, color: "#334155", fontWeight: "500" },

  saveButton: {
    flexDirection: 'row',
    backgroundColor: "#3B82F6",
    paddingVertical: 14,
    marginTop: 24,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: 'center',
  },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "700" },

  cancelButton: {
    flexDirection: 'row',
    paddingVertical: 14,
    marginTop: 12,
    borderRadius: 14,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: 'center',
  },
  cancelButtonText: { color: "#1E293B", fontSize: 16, fontWeight: "600" },

  qrContainer: { marginTop: 24, alignItems: 'center' },
  qrLabel: { fontSize: 16, fontWeight: '600', marginBottom: 12, color: '#1E293B' },
});

export default NewTicketScreen;
