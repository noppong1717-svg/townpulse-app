import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, Image, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

interface Category { id: string; name: string; icon: string; bgColor: string; }
interface EventItem { id: string; title: string; date: string; distance: string; rating: string; image: string; isVerified: boolean; }

export default function HomeScreen() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recommendedEvents, setRecommendedEvents] = useState<EventItem[]>([]);
  const [currentLocationName, setCurrentLocationName] = useState<string>('กำลังหาตำแหน่ง...');

  // -----------------------------------------------------------------
  // 🔌 [Backend Logic] ฟังก์ชันดึงข้อมูลจาก API
  // -----------------------------------------------------------------
  const fetchHomeData = async () => {
    try {
      /* // TODO: Backend เอาคอมเมนต์ออก แล้วใส่ URL ดึงข้อมูลหน้า Home
      const response = await fetch('http://localhost/townpulse/api/home.php');
      const data = await response.json();
      setCategories(data.categories);
      setRecommendedEvents(data.events);
      */
      
      // ข้อมูลจำลองพรีเมียม
      setTimeout(() => {
        setCategories([
          { id: '1', name: 'อาหาร', icon: '🍽️', bgColor: '#FFE4E6' },
          { id: '2', name: 'งานวัด', icon: '🎡', bgColor: '#FEF3C7' }, 
          { id: '3', name: 'ช้อปปิ้ง', icon: '🛍️', bgColor: '#F3E8FF' },
          { id: '4', name: 'ดนตรี', icon: '🎸', bgColor: '#E0E7FF' },
          { id: '5', name: 'กีฬา', icon: '🏃', bgColor: '#D1FAE5' },
          { id: '6', name: 'ศิลปะ', icon: '🎨', bgColor: '#E0F2FE' },
          { id: '7', name: 'เวิร์กชอป', icon: '📚', bgColor: '#FCE7F3' },
          { id: '8', name: 'อาสา', icon: '🤝', bgColor: '#DCFCE7' },
        ]);
        setRecommendedEvents([
          { id: 'EVT001', title: 'งานวัดภูเขาทอง 2569', date: '15 - 20 ก.พ.', distance: '0.5 กม.', rating: '4.8', image: 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?q=80&w=800&auto=format&fit=crop', isVerified: true },
          { id: 'EVT002', title: 'ตลาดนัดคลองถม (Night Market)', date: 'ทุกวันศุกร์ - อาทิตย์', distance: '1.2 กม.', rating: '4.5', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop', isVerified: true },
        ]);
        setCurrentLocationName('กรุงเทพมหานคร');
        setIsLoading(false); 
      }, 800); 
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchHomeData(); }, []);

  // -----------------------------------------------------------------
  // 📍 [Action Logic] รวมฟังก์ชันการกดปุ่มทั้งหมด
  // -----------------------------------------------------------------
  const handleNearMeClick = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('ปฏิเสธการเข้าถึง', 'กรุณาเปิด GPS เพื่อใช้งานฟีเจอร์นี้');
        return;
      }
      let location = await Location.getCurrentPositionAsync({});
      // ส่งพิกัดไปหน้า Explore
      router.push({ pathname: '/(tabs)/explore', params: { lat: location.coords.latitude, lon: location.coords.longitude, mode: 'near_me' } }); 
    } catch (error) {
      Alert.alert('ข้อผิดพลาด', 'ไม่สามารถดึงตำแหน่ง GPS ได้');
    }
  };

  const goToSearch = () => router.push('/(tabs)/explore');
  const goToNotifications = () => router.push('/notifications');
  const goToAllCategories = () => router.push('/all-categories');
  const goToCategory = (categoryName: string) => {
    // ส่งชื่อหมวดหมู่ไปหน้า Explore เพื่อใช้ Query
    router.push({ pathname: '/(tabs)/explore', params: { category: categoryName } }); 
  };
  const goToEventDetail = (eventId: string) => {
    // ใช้รูปแบบ Object เพื่อส่งค่า ID ไปหาหน้า [id].tsx ได้แบบไม่มี Error แดง
    router.push({ 
      pathname: '/event/[id]', 
      params: { id: eventId } 
    });
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E1B4B" />
        <Text style={styles.loadingText}>กำลังเตรียมกิจกรรมดีๆ สำหรับคุณ...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.locationWrapper}>
          <Text style={styles.greetingText}>สวัสดี, Gook 👋</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="location" size={16} color="#FF385C" />
            <Text style={styles.locationTitle}> {currentLocationName} </Text>
            <Ionicons name="chevron-down" size={14} color="#111827" />
          </View>
        </TouchableOpacity>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton} onPress={goToSearch} activeOpacity={0.6}>
            <Ionicons name="search-outline" size={26} color="#111827" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={goToNotifications} activeOpacity={0.6}>
            <View style={styles.notificationDot} />
            <Ionicons name="notifications-outline" size={26} color="#111827" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Banner */}
        <TouchableOpacity style={styles.bannerContainer} activeOpacity={0.9} onPress={() => goToEventDetail('EVT_HOT_01')}>
          <Image source={{ uri: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=800&auto=format&fit=crop' }} style={styles.bannerImage} />
          <View style={styles.bannerOverlay}>
            <View style={styles.bannerBadge}><Text style={styles.bannerBadgeText}>HOT EVENT 🔥</Text></View>
            <Text style={styles.bannerTitle}>เทศกาลดนตรีกลางคืน</Text>
            <Text style={styles.bannerSubTitle}>รวมงานที่คุณไม่ควรพลาด สัปดาห์นี้!</Text>
          </View>
        </TouchableOpacity>

        {/* Near Me */}
        <TouchableOpacity style={styles.heroButton} activeOpacity={0.8} onPress={handleNearMeClick}>
          <View style={styles.heroIconBg}><Ionicons name="compass" size={28} color="#FF385C" /></View>
          <View style={styles.heroTextContainer}>
            <Text style={styles.heroButtonTitle}>กิจกรรมใกล้ฉัน</Text>
            <Text style={styles.heroButtonSub}>ค้นหางานรอบตัวในรัศมี 5 กม.</Text>
          </View>
          <View style={styles.arrowCircle}><Ionicons name="arrow-forward" size={20} color="#FF385C" /></View>
        </TouchableOpacity>

        {/* Categories */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>หมวดหมู่ยอดฮิต</Text>
          <TouchableOpacity onPress={goToAllCategories}><Text style={styles.seeAllText}>ดูทั้งหมด</Text></TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
          {categories.map((cat) => (
            <TouchableOpacity key={cat.id} style={styles.categoryItem} activeOpacity={0.7} onPress={() => goToCategory(cat.name)}>
              <View style={[styles.categoryIconCircle, { backgroundColor: cat.bgColor }]}><Text style={styles.categoryIconText}>{cat.icon}</Text></View>
              <Text style={styles.categoryName}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Recommended */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>แนะนำสำหรับคุณ</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
          {recommendedEvents.map((event) => (
            <TouchableOpacity key={event.id} style={styles.eventCard} activeOpacity={0.95} onPress={() => goToEventDetail(event.id)}>
              <View style={styles.imageContainer}>
                <Image source={{ uri: event.image }} style={styles.eventImage} />
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={12} color="#FBBF24" />
                  <Text style={styles.ratingText}>{event.rating}</Text>
                </View>
              </View>
              <View style={styles.eventInfo}>
                <Text style={styles.eventTitle} numberOfLines={1}>{event.title}</Text>
                <Text style={styles.eventDate}>📅 {event.date}</Text>
                <View style={styles.eventFooter}>
                  <Text style={styles.eventDistance}>📍 ห่างไป {event.distance}</Text>
                  {event.isVerified && (
                    <View style={styles.verifiedBadge}>
                      <Ionicons name="checkmark-circle" size={14} color="#10B981" />
                      <Text style={styles.verifiedText}>Verified</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  loadingText: { fontFamily: 'Prompt_500Medium', color: '#64748B', marginTop: 12 },
  safeArea: { flex: 1, backgroundColor: '#F8FAFC', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 }, 
  scrollContent: { paddingBottom: 20 },
  headerContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, paddingBottom: 15, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  locationWrapper: { justifyContent: 'center' },
  greetingText: { fontSize: 13, color: '#64748B', fontFamily: 'Prompt_400Regular', marginBottom: 2 },
  locationTitle: { fontSize: 18, fontFamily: 'Prompt_700Bold', color: '#0F172A' },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { marginLeft: 16, position: 'relative' },
  notificationDot: { position: 'absolute', top: 0, right: 2, width: 10, height: 10, backgroundColor: '#EF4444', borderRadius: 5, zIndex: 1, borderWidth: 2, borderColor: '#FFF' },
  bannerContainer: { marginHorizontal: 20, marginTop: 20, height: 180, borderRadius: 24, overflow: 'hidden', backgroundColor: '#E2E8F0', elevation: 6, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 12 },
  bannerImage: { width: '100%', height: '100%', position: 'absolute' },
  bannerOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end', padding: 20 },
  bannerBadge: { backgroundColor: '#FF385C', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, alignSelf: 'flex-start', marginBottom: 8 },
  bannerBadgeText: { color: '#FFF', fontSize: 10, fontFamily: 'Prompt_700Bold', letterSpacing: 0.5 },
  bannerTitle: { color: '#FFF', fontSize: 22, fontFamily: 'Prompt_700Bold', marginBottom: 2 },
  bannerSubTitle: { color: '#F8FAFC', fontSize: 13, fontFamily: 'Prompt_400Regular' },
  heroButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E1B4B', marginHorizontal: 20, marginTop: 25, padding: 18, borderRadius: 24, elevation: 8, shadowColor: '#1E1B4B', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 12 },
  heroIconBg: { backgroundColor: '#FFF', padding: 12, borderRadius: 18, marginRight: 15 },
  heroTextContainer: { flex: 1 },
  heroButtonTitle: { color: '#FFF', fontSize: 18, fontFamily: 'Prompt_700Bold', marginBottom: 2 },
  heroButtonSub: { color: '#94A3B8', fontSize: 12, fontFamily: 'Prompt_400Regular' },
  arrowCircle: { backgroundColor: 'rgba(255,255,255,0.15)', padding: 10, borderRadius: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 32, marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontFamily: 'Prompt_700Bold', color: '#0F172A' },
  seeAllText: { fontSize: 14, color: '#FF385C', fontFamily: 'Prompt_500Medium' },
  horizontalScroll: { paddingHorizontal: 20 },
  categoryItem: { alignItems: 'center', marginRight: 24 },
  categoryIconCircle: { width: 68, height: 68, borderRadius: 34, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  categoryIconText: { fontSize: 32 },
  categoryName: { fontSize: 14, color: '#475569', fontFamily: 'Prompt_500Medium' },
  eventCard: { width: width * 0.72, backgroundColor: '#FFF', borderRadius: 24, marginRight: 20, elevation: 5, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, marginBottom: 15 },
  imageContainer: { overflow: 'hidden', borderTopLeftRadius: 24, borderTopRightRadius: 24 }, 
  eventImage: { width: '100%', height: 150 },
  ratingBadge: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  ratingText: { fontSize: 12, fontFamily: 'Prompt_700Bold', color: '#D97706', marginLeft: 4 },
  eventInfo: { padding: 16 },
  eventTitle: { fontSize: 17, fontFamily: 'Prompt_700Bold', color: '#0F172A', marginBottom: 6 },
  eventDate: { fontSize: 13, color: '#64748B', fontFamily: 'Prompt_400Regular', marginBottom: 12 },
  eventFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eventDistance: { fontSize: 13, color: '#475569', fontFamily: 'Prompt_500Medium' },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  verifiedText: { fontSize: 11, fontFamily: 'Prompt_700Bold', color: '#059669', marginLeft: 4 },
});