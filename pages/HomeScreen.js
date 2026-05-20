import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
  TextInput,
  Modal,
} from 'react-native';
import { getAllHewans, createHewan } from '../service/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({
    houseCount: 0,
    apartmentCount: 0,
    lodgingCount: 0,
    houseTotalPrice: 0,
    apartmentTotalPrice: 0,
    lodgingTotalPrice: 0,
  });
  const [total, setTotal] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [form, setForm] = useState({
    pemilikHewan: '',
    jenisHewan: '1',
    beratHewan: '',
    kandangHewan: '',
  });

  const fetchData = async () => {
    try {
      const response = await getAllHewans();
      console.log('API Response:', JSON.stringify(response, null, 2));
      
      if (response.status === 200 && response.data) {
        let hewanData = [];
        let statsData = {};
        
        // Cek struktur response yang berbeda
        if (response.data.data && Array.isArray(response.data.data)) {
          // Format: { status: 200, data: { data: [...], stats: {...}, total: ... } }
          hewanData = response.data.data;
          statsData = response.data.stats || {};
          setTotal(response.data.total || hewanData.length);
        } else if (Array.isArray(response.data)) {
          // Format: { status: 200, data: [...] }
          hewanData = response.data;
          // Hitung stats manual dari data
          statsData = calculateStats(hewanData);
          setTotal(hewanData.length);
        } else if (response.data.data && Array.isArray(response.data.data.data)) {
          // Format nested lain
          hewanData = response.data.data.data;
          statsData = response.data.data.stats || {};
          setTotal(response.data.data.total || hewanData.length);
        } else {
          hewanData = [];
          statsData = {};
          setTotal(0);
        }
        
        setData(hewanData);
        setStats({
          houseCount: statsData.houseCount || 0,
          apartmentCount: statsData.apartmentCount || 0,
          lodgingCount: statsData.lodgingCount || 0,
          houseTotalPrice: statsData.houseTotalPrice || 0,
          apartmentTotalPrice: statsData.apartmentTotalPrice || 0,
          lodgingTotalPrice: statsData.lodgingTotalPrice || 0,
        });
      } else {
        console.log('Response error:', response);
        Alert.alert('Error', response.message || 'Gagal mengambil data');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      Alert.alert('Error', 'Terjadi kesalahan koneksi');
    }
  };

  
  const calculateStats = (hewans) => {
    const stats = {
      houseCount: 0,
      apartmentCount: 0,
      lodgingCount: 0,
      houseTotalPrice: 0,
      apartmentTotalPrice: 0,
      lodgingTotalPrice: 0,
    };
    
    hewans.forEach((item) => {
      if (item.jenisHewan === '1') {
        stats.houseCount++;
        stats.houseTotalPrice += item.hargaHewan || 0;
      } else if (item.jenisHewan === '2') {
        stats.apartmentCount++;
        stats.apartmentTotalPrice += item.hargaHewan || 0;
      } else if (item.jenisHewan === '3') {
        stats.lodgingCount++;
        stats.lodgingTotalPrice += item.hargaHewan || 0;
      }
    });
    
    return stats;
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Apakah Anda yakin ingin logout?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Logout',
        onPress: async () => {
          try {
            await AsyncStorage.removeItem('isLoggedIn');
            await AsyncStorage.removeItem('username');
            console.log('Logout success');
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          } catch (error) {
            console.error('Logout error:', error);
          }
        },
      },
    ]);
  };

  const handleCreate = async () => {
    if (!form.pemilikHewan || !form.kandangHewan || !form.beratHewan) {
      Alert.alert('Error', 'Semua field harus diisi');
      return;
    }

    setLoading(true);
    const response = await createHewan({
      pemilikHewan: form.pemilikHewan,
      jenisHewan: form.jenisHewan,
      beratHewan: Number.parseInt(form.beratHewan),
      kandangHewan: form.kandangHewan,
      
    });
    setLoading(false);

    if (response.status === 201) {
      Alert.alert('Berhasil', 'Data berhasil ditambahkan');
      setModalVisible(false);
      setForm({ pemilikHewan: '', jenisHewan: '1', beratHewan: '',kandangHewan: '' });
      fetchData();
    } else {
      Alert.alert('Gagal', response.message);
    }
  };

  const StatCard = ({ title, count, totalPrice, color, screen }) => (
    <TouchableOpacity
      style={[styles.statCard, { backgroundColor: color }]}
      onPress={() => navigation.navigate(screen)}
    >
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statCount}>{count} ekor</Text>
      <Text style={styles.statPrice}>Rp {totalPrice?.toLocaleString()}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>Total Hewan</Text>
          <Text style={styles.totalValue}>{total}</Text>
        </View>

        <Text style={styles.sectionTitle}>Kategori Hewan</Text>
        <View style={styles.statsContainer}>
          <StatCard
            title="Sapi"
            count={stats.houseCount}
            totalPrice={stats.houseTotalPrice}
            color="#3498db"
            screen="House"
          />
          <StatCard
            title="Domba"
            count={stats.apartmentCount}
            totalPrice={stats.apartmentTotalPrice}
            color="#2ecc71"
            screen="Apartment"
          />
          <StatCard
            title="Kambing"
            count={stats.lodgingCount}
            totalPrice={stats.lodgingTotalPrice}
            color="#e74c3c"
            screen="Boarding"
          />
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.addButtonText}>+ Tambah Hewan</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Daftar Hewan</Text>
        {data.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.itemCard}
            onPress={() => navigation.navigate('Detail', { id: item.id })}
          >
            <View>
              <Text style={styles.itemName}>{item.pemilikHewan}</Text>
              <Text style={styles.itemLocation}>{item.kandangHewan}</Text>
            </View>
            <View>
              <Text style={styles.itemPrice}>Rp {item.hargaHewan?.toLocaleString()}</Text>
              <Text style={styles.itemArea}>{item.beratHewan} kg</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Modal Create */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Tambah Hewan</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Nama Pemilik"
              value={form.pemilikHewan}
              onChangeText={(text) => setForm({ ...form, pemilikHewan: text })}
            />

            <View style={styles.typeContainer}>
              <TouchableOpacity
                style={[styles.typeBtn, form.jenisHewan === '1' && styles.typeActive]}
                onPress={() => setForm({ ...form, jenisHewan: '1' })}
              >
                <Text style={form.jenisHewan === '1' ? styles.typeActiveText : styles.typeText}>
                  Sapi
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, form.jenisHewan === '2' && styles.typeActive]}
                onPress={() => setForm({ ...form, jenisHewan: '2' })}
              >
                <Text style={form.jenisHewan === '2' ? styles.typeActiveText : styles.typeText}>
                  Domba
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, form.jenisHewan === '3' && styles.typeActive]}
                onPress={() => setForm({ ...form, jenisHewan: '3' })}
              >
                <Text style={form.jenisHewan === '3' ? styles.typeActiveText : styles.typeText}>
                  Kambing
                </Text>
              </TouchableOpacity>
            </View>

<TextInput
              style={styles.modalInput}
              placeholder="Berat (kg)"
              keyboardType="numeric"
              value={form.beratHewan}
              onChangeText={(text) => setForm({ ...form, beratHewan: text })}
            />
            
            <TextInput
              style={styles.modalInput}
              placeholder="Lokasi (Jakarta, Tangerang, Bekasi)"
              value={form.kandangHewan}
              onChangeText={(text) => setForm({ ...form, kandangHewan: text })}
            />

            

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.saveBtn]}
                onPress={handleCreate}
                disabled={loading}
              >
                <Text style={styles.saveBtnText}>{loading ? 'Menyimpan...' : 'Simpan'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#2c3e50',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  logoutText: { color: '#e74c3c', fontSize: 16 },
  totalCard: {
    backgroundColor: '#3498db',
    margin: 15,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
  },
  totalLabel: { color: '#fff', fontSize: 16 },
  totalValue: { color: '#fff', fontSize: 48, fontWeight: 'bold' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginHorizontal: 15, marginTop: 15 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', padding: 10 },
  statCard: {
    flex: 1,
    margin: 5,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  statTitle: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  statCount: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginTop: 5 },
  statPrice: { color: '#fff', fontSize: 12, marginTop: 5 },
  addButton: {
    backgroundColor: '#2ecc71',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 5,
    padding: 15,
    borderRadius: 10,
    elevation: 2,
  },
  itemName: { fontSize: 16, fontWeight: 'bold' },
  itemLocation: { color: '#666', marginTop: 5 },
  itemPrice: { fontSize: 16, fontWeight: 'bold', color: '#3498db' },
  itemArea: { color: '#999', fontSize: 12, textAlign: 'right' },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 20,
  },
  modalContent: { backgroundColor: '#fff', borderRadius: 15, padding: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  typeContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  typeBtn: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    backgroundColor: '#ecf0f1',
    marginHorizontal: 3,
    borderRadius: 8,
  },
  typeActive: { backgroundColor: '#3498db' },
  typeText: { color: '#333' },
  typeActiveText: { color: '#fff' },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  modalBtn: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 5 },
  cancelBtn: { backgroundColor: '#ecf0f1' },
  cancelBtnText: { color: '#333' },
  saveBtn: { backgroundColor: '#2ecc71' },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
});