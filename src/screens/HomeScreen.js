// HomeScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  getActiveTickets,
  getHistoryTickets,
  deleteHistoryTicket,
} from '../storage/ticketStorage';

const HomeScreen = ({ navigation }) => {
  const [activeTickets, setActiveTickets] = useState([]);
  const [historyTickets, setHistoryTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [active, history] = await Promise.all([
        getActiveTickets(),
        getHistoryTickets(),
      ]);
      setActiveTickets(active);
      setHistoryTickets(
        history
          .filter((t) => t.exitTime)
          .sort((a, b) => new Date(b.exitTime) - new Date(a.exitTime))
      );
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleDeleteHistoryTicket = (id, parkingName) => {
    Alert.alert(
      'Supprimer ce ticket ?',
      `Voulez-vous vraiment supprimer le ticket du parking "${parkingName}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            await deleteHistoryTicket(id);
            loadData();
          },
        },
      ]
    );
  };

  const computeDuration = (entryTime, exitTime) => {
    if (!entryTime || !exitTime) return 0;
    const start = new Date(entryTime);
    const end = new Date(exitTime);
    const diffMs = end - start;
    return Math.round(diffMs / 60000); // minutes
  };

  const renderActiveTicket = (ticket) => (
    <TouchableOpacity
      key={ticket.id}
      style={styles.ticketCardActive}
      onPress={() => navigation.navigate('TicketDetail', { ticketId: ticket.id })}
    >
      <View style={styles.ticketHeader}>
        <MaterialCommunityIcons name="parking" size={24} color="#3B82F6" />
        <Text style={styles.ticketParking}>{ticket.parkingName}</Text>
      </View>
      <View style={styles.ticketBody}>
        <View style={styles.ticketRow}>
          <Ionicons name="time-outline" size={18} color="#3B82F6" />
          <Text style={styles.ticketText}>Entrée : {ticket.entryTime}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderHistoryTicket = (ticket) => (
    <View key={ticket.id} style={styles.ticketCardHistory}>
      <View style={styles.ticketRow}>
        <MaterialCommunityIcons name="parking" size={20} color="#10B981" />
        <Text style={styles.ticketText}>{ticket.parkingName}</Text>
      </View>
      <View style={styles.ticketRow}>
        <Ionicons name="enter-outline" size={18} color="#10B981" />
        <Text style={styles.ticketText}>Entrée : {ticket.entryTime}</Text>
      </View>
      <View style={styles.ticketRow}>
        <Ionicons name="exit-outline" size={18} color="#EF4444" />
        <Text style={styles.ticketText}>Sortie : {ticket.exitTime}</Text>
      </View>
      <View style={styles.ticketRow}>
        <Ionicons name="timer-outline" size={18} color="#64748B" />
        <Text style={styles.ticketText}>
          Durée : {computeDuration(ticket.entryTime, ticket.exitTime)} min
        </Text>
      </View>
      <View style={styles.ticketRow}>
        <Ionicons name="cash-outline" size={18} color="#F59E0B" />
        <Text style={styles.ticketText}>Montant : {ticket.totalAmount} FCFA</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteHistoryTicket(ticket.id, ticket.parkingName)}
      >
        <Text style={styles.deleteButtonText}>Supprimer</Text>
      </TouchableOpacity>
    </View>
  );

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
        <Ionicons name="ticket-outline" size={36} color="#fff" />
        <Text style={styles.headerTitle}>Ticket Parking</Text>
        <Text style={styles.headerSubtitle}>
          Gérez vos tickets actifs et votre historique
        </Text>
      </View>

      <FlatList
        data={[{ type: 'content' }]}
        keyExtractor={(item) => item.type}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={() => (
          <View style={{ paddingHorizontal: 16, paddingBottom: 20 }}>
            {/* Tickets en cours */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <MaterialCommunityIcons
                  name="clock-outline"
                  size={24}
                  color="#3B82F6"
                />
                <Text style={styles.sectionTitle}>Tickets en cours</Text>
              </View>
              {activeTickets.length === 0 ? (
                <Text style={styles.emptyText}>
                  Aucun ticket actif pour le moment.
                </Text>
              ) : (
                activeTickets.map(renderActiveTicket)
              )}
            </View>

            {/* Historique (5 derniers) */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderHistory}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialCommunityIcons name="history" size={24} color="#10B981" />
                  <Text style={styles.sectionTitle}>Historique des tickets</Text>
                </View>
                {historyTickets.length > 5 && (
                  <TouchableOpacity
                    style={styles.viewAllButtonSmall}
                    onPress={() => navigation.navigate('History')}
                  >
                    <Text style={styles.viewAllButtonTextSmall}>Voir tout</Text>
                  </TouchableOpacity>
                )}
              </View>

              {historyTickets.length === 0 ? (
                <Text style={styles.emptyText}>
                  Aucun ticket historique pour le moment.
                </Text>
              ) : (
                historyTickets.slice(0, 5).map(renderHistoryTicket)
              )}
            </View>
          </View>
        )}
      />

      {/* BOUTON FLOTANT AJOUT TICKET */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('NewTicket')}
      >
        <Ionicons name="add-circle" size={28} color="#fff" />
        <Text style={styles.addButtonText}>Ajouter un ticket</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  // HEADER
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 16,
    backgroundColor: '#3B82F6',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
  },
  headerTitle: { fontSize: 26, fontWeight: '700', color: '#fff', marginTop: 8 },
  headerSubtitle: { fontSize: 14, color: '#E0E7FF', marginTop: 4 },

  // SECTIONS
  section: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 1,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
    marginBottom: 100,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  sectionHeaderHistory: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginLeft: 8, color: '#1E293B' },
  emptyText: { fontSize: 14, color: '#64748B', fontStyle: 'italic' },

  // TICKET ACTIF
  ticketCardActive: {
    backgroundColor: '#E0F2FE',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },

  ticketHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  ticketParking: { fontSize: 16, fontWeight: '700', marginLeft: 8, color: '#1E293B' },
  ticketBody: { marginLeft: 2 },
  ticketRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  ticketText: { fontSize: 14, color: '#1E293B', marginLeft: 6 },

  // TICKET HISTORIQUE
  ticketCardHistory: {
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },

  // BOUTON FLOTANT AJOUT
  addButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: '700', marginLeft: 8 },

  // BOUTON “Voir tout”
  viewAllButtonSmall: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: '#10B981',
    borderRadius: 12,
  },
  viewAllButtonTextSmall: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },

  deleteButton: {
    marginTop: 8,
    alignSelf: 'flex-end',
    backgroundColor: '#EF4444',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  deleteButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  // LOADING
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5F9' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#334155' },
});

export default HomeScreen;
