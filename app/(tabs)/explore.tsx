import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// 🌟 Mock Data รอ Backend
const MOCK_EVENTS = [
  { id: 'EVT001', title: 'งานวัดภูเขาทอง 2569', category: 'งานวัด', date: '15 - 20 ก.พ.', distance: '0.5 กม.', image: 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?q=80&w=500' },
  { id: 'EVT002', title: 'ตลาดนัดคลองถม', category: 'ช้อปปิ้ง', date: 'ทุกวันศุกร์ - อาทิตย์', distance: '1.2 กม.', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=500' },
  { id: 'EVT_HOT_01', title: 'เทศกาลดนตรีกลางคืน', category: 'ดนตรี', date: '28 ก.พ. 2569', distance: '3.5 กม.', image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=500' },
];
const FILTERS = ['ทั้งหมด', 'อาหาร', 'งานวัด', 'ช้อปปิ้ง', 'ดนตรี', 'กีฬา'];

export default function ExploreScreen() {
  const router = useRouter();
  const params = useLocalSearchParams(); 
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ทั้งหมด');
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 🔌 จุดรับค่าจากหน้า Home (ถ้ากดหมวดหมู่มา ให้เซ็ต Filter ตามนั้น)
    if (params.category) { setActiveFilter(params.category as string); }
    fetchEvents(searchQuery, params.category as string || 'ทั้งหมด');
  }, [params]);

  const fetchEvents = (search: string, filter: string) => {
    setIsLoading(true);
    /* // TODO: Backend ยิง API ค้นหา
    const response = await fetch(`http://localhost/api/search.php?q=${search}&category=${filter}`);
    const data = await response.json(); setEvents(data);
    */
    setTimeout(() => {
      let result = MOCK_EVENTS;
      if (filter !== 'ทั้งหมด') result = result.filter(e => e.category === filter);
      if (search) result = result.filter(e => e.title.includes(search));
      setEvents(result);
      setIsLoading(false);
    }, 600);
  };

  const handleSearch = () => fetchEvents(searchQuery, activeFilter);
  const handleFilter = (filter: string) => { setActiveFilter(filter); fetchEvents(searchQuery, filter); };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>สำรวจกิจกรรม 🔍</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#94A3B8" />
          <TextInput 
            style={styles.searchInput} placeholder="ค้นหางาน, สถานที่ หรือ คอนเสิร์ต..." 
            value={searchQuery} onChangeText={setSearchQuery} onSubmitEditing={handleSearch}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => { setSearchQuery(''); fetchEvents('', activeFilter); }}>
              <Ionicons name="close-circle" size={20} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={{ paddingVertical: 15 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
          {FILTERS.map(filter => (
            <TouchableOpacity 
              key={filter} onPress={() => handleFilter(filter)}
              style={[styles.filterChip, activeFilter === filter && styles.activeFilterChip]}
            >
              <Text style={[styles.filterText, activeFilter === filter && styles.activeFilterText]}>{filter}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#FF385C" /></View>
      ) : events.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="search-outline" size={60} color="#CBD5E1" />
          <Text style={styles.emptyText}>ไม่พบกิจกรรมที่คุณค้นหา</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false}>
          {events.map(event => (
            <TouchableOpacity 
              key={event.id} 
              style={styles.eventCard} 
              // 🌟 แก้ไขตรงนี้แล้วครับ ใช้ Object แบบ Type-safe
              onPress={() => router.push({ pathname: '/event/[id]', params: { id: event.id } })}
            >
              <Image source={{ uri: event.image }} style={styles.eventImage} />
              <View style={styles.eventInfo}>
                <Text style={styles.eventCategory}>{event.category}</Text>
                <Text style={styles.eventTitle} numberOfLines={2}>{event.title}</Text>
                <View style={styles.eventFooter}>
                  <Text style={styles.eventDate}>📅 {event.date}</Text>
                  <Text style={styles.eventDistance}>📍 {event.distance}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { padding: 20, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  title: { fontSize: 24, fontFamily: 'Prompt_700Bold', color: '#0F172A', marginBottom: 15 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', borderRadius: 12, paddingHorizontal: 15, height: 50 },
  searchInput: { flex: 1, marginLeft: 10, fontFamily: 'Prompt_400Regular', fontSize: 15, color: '#0F172A' },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 10 },
  activeFilterChip: { backgroundColor: '#1E1B4B', borderColor: '#1E1B4B' },
  filterText: { fontFamily: 'Prompt_500Medium', color: '#64748B', fontSize: 13 },
  activeFilterText: { color: '#FFF' },
  listContainer: { padding: 20, paddingBottom: 40 },
  eventCard: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 16, marginBottom: 15, elevation: 3, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 8, overflow: 'hidden' },
  eventImage: { width: 110, height: 110 },
  eventInfo: { flex: 1, padding: 12, justifyContent: 'space-between' },
  eventCategory: { fontFamily: 'Prompt_700Bold', fontSize: 10, color: '#FF385C', textTransform: 'uppercase' },
  eventTitle: { fontFamily: 'Prompt_700Bold', fontSize: 15, color: '#0F172A', lineHeight: 22 },
  eventFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  eventDate: { fontFamily: 'Prompt_400Regular', fontSize: 11, color: '#64748B' },
  eventDistance: { fontFamily: 'Prompt_500Medium', fontSize: 11, color: '#475569' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontFamily: 'Prompt_400Regular', color: '#94A3B8', marginTop: 15, fontSize: 15 }
});