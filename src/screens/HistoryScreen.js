// HistoryScreen.js
import React, { useState, useEffect } from 'react';
import { 
  View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator 
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { getHistoryTickets, deleteHistoryTicket } from '../storage/ticketStorage';
import TicketItem from '../components/TicketItem';

const HistoryScreen = ({ navigation }) => {
  const [historyTickets, setHistoryTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const list = await getHistoryTickets();
      setHistoryTickets(list.sort((a, b) => new Date(b.exitTime) - new Date(a.exitTime)));
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = (ticketId, parkingName) => {
    Alert.alert(
      'Supprimer le ticket',
      `Voulez-vous vraiment supprimer le ticket de ${parkingName} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            const success = await deleteHistoryTicket(ticketId);
            if (success) loadHistory();
          }
        }
      ]
    );
  };

  const computeDuration = (entryTime, exitTime) => {
    if (!entryTime || !exitTime) return 0;
    const start = new Date(entryTime);
    const end = new Date(exitTime);
    const diffMs = end - start;
    const diffMin = Math.round(diffMs / 60000);
    return diffMin;
  };

  const getStats = () => {
    const totalAmount = historyTickets.reduce((sum, t) => sum + t.totalAmount, 0);
    const count = historyTickets.length;
    const avgAmount = count > 0 ? Math.round(totalAmount / count) : 0;
    return { totalAmount, count, avgAmount };
  };

  const stats = getStats();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Chargement…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Retour</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Historique des tickets</Text>
        <Text style={styles.headerSubtitle}>Consultez vos anciens tickets</Text>
      </View>

      {/* STATS CARD */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Total</Text>
          <Text style={styles.statValue}>{stats.totalAmount} FCFA</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Tickets</Text>
          <Text style={styles.statValue}>{stats.count}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Moyenne</Text>
          <Text style={styles.statValue}>{stats.avgAmount} FCFA</Text>
        </View>
      </View>

      {/* LISTE DES TICKETS */}
      <FlatList
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40, paddingTop: 10 }}
        data={historyTickets}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <View style={styles.ticketCard}>
            {/* Ticket Info */}
            <View style={styles.ticketRow}>
              <MaterialCommunityIcons name="parking" size={20} color="#3B82F6" />
              <Text style={styles.ticketText}>{item.parkingName}</Text>
            </View>
            <View style={styles.ticketRow}>
              <Ionicons name="enter-outline" size={18} color="#10B981" />
              <Text style={styles.ticketText}>Entrée : {item.entryTime}</Text>
            </View>
            <View style={styles.ticketRow}>
              <Ionicons name="exit-outline" size={18} color="#EF4444" />
              <Text style={styles.ticketText}>Sortie : {item.exitTime}</Text>
            </View>
            <View style={styles.ticketRow}>
              <Ionicons name="timer-outline" size={18} color="#64748B" />
              <Text style={styles.ticketText}>Durée : {computeDuration(item.entryTime, item.exitTime)} min</Text>
            </View>
            <View style={styles.ticketRow}>
              <Ionicons name="cash-outline" size={18} color="#F59E0B" />
              <Text style={styles.ticketText}>Montant : {item.totalAmount} FCFA</Text>
            </View>

            {/* Bouton Supprimer */}
            <TouchableOpacity 
              style={styles.deleteButton} 
              onPress={() => handleDelete(item.id, item.parkingName)}
            >
              <Text style={styles.deleteButtonText}>Supprimer</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

// ------------ STYLES PROFESSIONNELS -----------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F1F5F9",
  },

  // HEADER
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
    backgroundColor: "#3B82F6",
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
    marginTop: 10,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#E0E7FF",
    marginTop: 4,
    marginBottom: 8,
  },
  backButton: {
    color: "#E0E7FF",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },

  // STATS CARD
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: -25,
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  statBox: {
    alignItems: "center",
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: "#64748B",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E293B",
    marginTop: 4,
  },

  // TICKET CARD
  ticketCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  ticketRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  ticketText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#1E293B",
  },
  separator: {
    height: 12,
  },
  deleteButton: {
    marginTop: 10,
    alignSelf: "flex-end",
    backgroundColor: "#EF4444",
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  // LOADING
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#334155",
  },
});

export default HistoryScreen;
