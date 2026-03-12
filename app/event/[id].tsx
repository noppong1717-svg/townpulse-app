import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, Image, Linking, Platform, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

// -----------------------------------------------------------------
// 🌟 [Mock Data] ข้อมูลจำลองแบบครบทุกงาน
// -----------------------------------------------------------------
const MOCK_EVENTS: any = {
  'EVT001': {
    title: 'งานวัดภูเขาทอง 2569',
    date: '15 - 20 ก.พ. 2569 • 16:00 - 23:00 น.',
    location: 'วัดสระเกศราชวรมหาวิหาร (ภูเขาทอง)',
    distance: '0.5 กม.',
    price: 'เข้าฟรี',
    rating: '4.8',
    reviewsCount: '1.2k',
    description: 'กลับมาอีกครั้งกับงานวัดที่ยิ่งใหญ่ที่สุดในกรุงเทพฯ สัมผัสบรรยากาศงานวัดย้อนยุค ของกินอร่อยๆ เพียบ ชิงช้าสวรรค์ ม้าหมุน พร้อมชมวิวกรุงเทพฯ แบบ 360 องศาบนยอดภูเขาทอง ห้ามพลาดเด็ดขาด!',
    image: 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?q=80&w=800&auto=format&fit=crop',
    organizer: 'ททท. กรุงเทพมหานคร',
    tags: ['เทศกาล', 'ของกิน', 'ถ่ายรูปสวย'],
    lat: 13.7538, 
    lng: 100.5066,
    adminPicks: [
      { id: '1', title: 'ผัดไทยเจ๊ต้อย', desc: 'ผัดไทยเตาถ่านคิวยาว รสชาติเข้มข้น ห้ามพลาด!', image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?q=80&w=400&auto=format&fit=crop' },
      { id: '2', title: 'จุดถ่ายรูปยอดเจดีย์', desc: 'วิวกรุงเทพฯ ยามค่ำคืนจากมุมสูง แสงไฟสวยมาก', image: 'https://images.unsplash.com/photo-1572074360340-02d250c6fb0e?q=80&w=400&auto=format&fit=crop' },
    ],
    reviews: [
      { id: 'r1', user: 'Somchai', rating: 5, comment: 'งานใหญ่มาก ของกินเยอะสุดๆ แนะนำให้ไปช่วงเย็นๆ จะได้ไม่ร้อนครับ', date: '1 วันที่แล้ว' },
      { id: 'r2', user: 'NongJane', rating: 4, comment: 'คนเยอะไปนิดนึง แต่บรรยากาศดี ถ่ายรูปสวยค่ะ', date: '3 วันที่แล้ว' },
    ]
  },
  'EVT002': {
    title: 'ตลาดนัดคลองถม (Night Market)',
    date: 'ทุกวันศุกร์ - อาทิตย์ • 18:00 - 01:00 น.',
    location: 'ย่านคลองถม กรุงเทพฯ',
    distance: '1.2 กม.',
    price: 'เข้าฟรี',
    rating: '4.5',
    reviewsCount: '856',
    description: 'สวรรค์ของนักช้อปปิ้งของมือสอง ของสะสม อะไหล่รถยนต์ และของวินเทจหายาก เดินชิลๆ ยามค่ำคืนพร้อมสตรีทฟู้ดอร่อยๆ ตลอดทาง',
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop',
    organizer: 'สมาคมพ่อค้าคลองถม',
    tags: ['ช้อปปิ้ง', 'ของมือสอง', 'สตรีทฟู้ด'],
    lat: 13.7465, lng: 100.5061,
    adminPicks: [],
    reviews: []
  },
  'EVT_HOT_01': {
    title: 'เทศกาลดนตรีกลางคืน (Night Vibe Fest)',
    date: 'เสาร์ที่ 28 ก.พ. 2569 • 18:00 - 24:00 น.',
    location: 'ลานคนเมือง',
    distance: '3.5 กม.',
    price: '599.-',
    rating: '4.9',
    reviewsCount: '3.4k',
    description: 'ปลดปล่อยความสนุกไปกับเสียงดนตรีจากศิลปินอินดี้ชั้นนำ',
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=800&auto=format&fit=crop',
    organizer: 'Town Pulse',
    tags: ['คอนเสิร์ต', 'ดนตรีสด'],
    lat: 13.7525, lng: 100.5003,
    adminPicks: [],
    reviews: []
  }
};

export default function EventDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams(); 
  
  const [eventData, setEventData] = useState<any>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false); 
  const [reviewText, setReviewText] = useState('');
  const [userRating, setUserRating] = useState(0); // 🌟 เพิ่มตัวแปรเก็บคะแนนดาว

  useEffect(() => {
    // ป้องกันแอปพัง ถ้ารหัส id ยังส่งมาไม่ถึง
    const dataId = id ? (id as string) : 'EVT001';
    const data = MOCK_EVENTS[dataId] || MOCK_EVENTS['EVT001'];
    setEventData(data);
  }, [id]);

  const handleNavigate = () => {
    // เช็คให้ชัวร์ว่ามีพิกัด ไม่ให้แอปพัง
    if (!eventData?.lat || !eventData?.lng) {
      Alert.alert('ขออภัย', 'ไม่พบพิกัดสำหรับกิจกรรมนี้');
      return;
    }

    const scheme = Platform.select({ ios: 'maps://0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${eventData.lat},${eventData.lng}`;
    const label = eventData.title;
    
    const url = Platform.select({
      ios: `${scheme}${label}&ll=${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });

    Linking.canOpenURL(url as string).then(supported => {
      if (supported) {
        Linking.openURL(url as string);
      } else {
        Linking.openURL(`http://maps.apple.com/?ll=${latLng}&q=${label}`);
      }
    });
  };

  const handleSubmitReview = async () => {
    if (!isLoggedIn) {
      Alert.alert('ต้องเข้าสู่ระบบ', 'คุณต้องเข้าสู่ระบบก่อน จึงจะสามารถให้คะแนนและคอมเมนต์ได้', [
        { text: 'ยกเลิก', style: 'cancel' },
        { text: 'ไปหน้า Login', onPress: () => router.push('/') }
      ]);
      return;
    }
    
    if (userRating === 0) {
      Alert.alert('แจ้งเตือน', 'กรุณากดให้คะแนนดาวก่อนส่งรีวิวครับ ⭐');
      return;
    }

    if (!reviewText.trim()) {
      Alert.alert('แจ้งเตือน', 'กรุณาพิมพ์ความคิดเห็นของคุณก่อนส่ง');
      return;
    }

    // 📦 ก้อนข้อมูลที่เตรียมส่งให้ Backend (นำไป INSERT INTO database)
    const reviewPayload = {
      eventId: id,
      userId: 'USER_123', // สมมติรหัสผู้ใช้ที่ล็อกอิน
      rating: userRating,
      comment: reviewText
    };

    /*
    // TODO: 🛠️ Backend ปลดคอมเมนต์ตรงนี้ แล้วเอา URL ของ API มาใส่ได้เลย
    try {
      const response = await fetch('http://localhost/townpulse/api/add_review.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reviewPayload)
      });
      const result = await response.json();
      if(result.status === 'success') {
         // รีเฟรชข้อมูลรีวิวใหม่
      }
    } catch (error) {
      console.error(error);
    }
    */

    Alert.alert('สำเร็จ 🎉', `คุณให้ ${userRating} ดาว!\nและระบบจำลองการส่งข้อมูลให้ Backend แล้ว`);
    setUserRating(0); // เคลียร์ดาว
    setReviewText(''); // เคลียร์ช่องพิมพ์
  };

  // โชว์หมุนๆ ระหว่างรอโหลด ป้องกันแอปพังจอแดง
  if (!eventData) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#FF385C" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        <View style={styles.imageContainer}>
          <Image source={{ uri: eventData?.image }} style={styles.heroImage} />
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.iconCircle} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#0F172A" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconCircle} onPress={() => setIsFavorite(!isFavorite)}>
              <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={24} color={isFavorite ? "#FF385C" : "#0F172A"} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.contentContainer}>
          <View style={styles.rowBetween}>
            <View style={{ flexDirection: 'row' }}>
              {(eventData?.tags || []).map((tag: string, index: number) => (
                <View key={index} style={styles.tagBadge}><Text style={styles.tagText}>{tag}</Text></View>
              ))}
            </View>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#FBBF24" />
              <Text style={styles.ratingText}>{eventData?.rating} <Text style={styles.reviewText}>({eventData?.reviewsCount})</Text></Text>
            </View>
          </View>

          <Text style={styles.title}>{eventData?.title}</Text>
          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}><Ionicons name="calendar" size={20} color="#FF385C" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>วันและเวลา</Text>
              <Text style={styles.infoDetail}>{eventData?.date}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoIconBox}><Ionicons name="location" size={20} color="#FF385C" /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>สถานที่จัดงาน</Text>
              <Text style={styles.infoDetail}>{eventData?.location}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>เกี่ยวกับกิจกรรม</Text>
          <Text style={styles.descriptionText}>{eventData?.description}</Text>

          <View style={styles.divider} />

          {/* Admin Picks */}
          {(eventData?.adminPicks?.length > 0) && (
            <View style={{ marginBottom: 30 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                <Ionicons name="sparkles" size={20} color="#F59E0B" />
                <Text style={[styles.sectionTitle, { marginBottom: 0, marginLeft: 8 }]}>ไฮไลท์แนะนำโดยแอดมิน</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -25, paddingHorizontal: 25 }}>
                {eventData.adminPicks.map((pick: any) => (
                  <View key={pick.id} style={styles.adminPickCard}>
                    <Image source={{ uri: pick.image }} style={styles.adminPickImage} />
                    <View style={styles.adminPickInfo}>
                      <Text style={styles.adminPickTitle} numberOfLines={1}>{pick.title}</Text>
                      <Text style={styles.adminPickDesc} numberOfLines={2}>{pick.desc}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Reviews */}
          <View style={{ marginBottom: 30 }}>
            <Text style={styles.sectionTitle}>ความคิดเห็นจากผู้ใช้</Text>
            <View style={styles.reviewForm}>
              <Text style={styles.reviewFormTitle}>คุณคิดอย่างไรกับงานนี้?</Text>
              <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                {/* 🌟 ทำให้ดาวกดได้และเปลี่ยนสีตามคะแนน */}
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity key={star} onPress={() => setUserRating(star)} activeOpacity={0.7}>
                    <Ionicons 
                      name={star <= userRating ? "star" : "star-outline"} 
                      size={32} 
                      color={star <= userRating ? "#FBBF24" : "#D1D5DB"} 
                      style={{ marginRight: 8 }} 
                    />
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput 
                style={styles.reviewInput}
                placeholder="แบ่งปันประสบการณ์ของคุณ..."
                multiline
                value={reviewText}
                onChangeText={setReviewText}
              />
              <TouchableOpacity style={styles.submitReviewBtn} onPress={handleSubmitReview}>
                <Text style={styles.submitReviewText}>ส่งรีวิว</Text>
              </TouchableOpacity>
            </View>

            {(eventData?.reviews || []).map((rev: any) => (
              <View key={rev.id} style={styles.reviewItem}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewAvatar}>
                    <Text style={{ fontFamily: 'Prompt_700Bold', color: '#FFF' }}>{rev.user.charAt(0)}</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.reviewUser}>{rev.user}</Text>
                    <Text style={styles.reviewDate}>{rev.date}</Text>
                  </View>
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={12} color="#FBBF24" />
                    <Text style={styles.ratingText}>{rev.rating}</Text>
                  </View>
                </View>
                <Text style={styles.reviewComment}>{rev.comment}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.mapButton} onPress={handleNavigate} activeOpacity={0.8}>
          <Ionicons name="navigate-circle" size={28} color="#FFF" />
          <Text style={styles.mapButtonText}>นำทาง</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  imageContainer: { width: '100%', height: 350, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  topBar: { position: 'absolute', top: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight! + 10, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' },
  iconCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.95)', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4 },
  
  contentContainer: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 30, borderTopRightRadius: 30, marginTop: -30, padding: 25 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  tagBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginRight: 8 },
  tagText: { fontFamily: 'Prompt_500Medium', color: '#475569', fontSize: 12 },
  ratingBadge: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { fontFamily: 'Prompt_700Bold', color: '#0F172A', fontSize: 14, marginLeft: 4 },
  reviewText: { fontFamily: 'Prompt_400Regular', color: '#94A3B8', fontSize: 12 },
  
  title: { fontSize: 24, fontFamily: 'Prompt_700Bold', color: '#0F172A', lineHeight: 32 },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 20 },
  
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  infoIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFE4E6', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  infoTitle: { fontFamily: 'Prompt_400Regular', color: '#64748B', fontSize: 12, marginBottom: 2 },
  infoDetail: { fontFamily: 'Prompt_500Medium', color: '#0F172A', fontSize: 14 },
  
  sectionTitle: { fontSize: 18, fontFamily: 'Prompt_700Bold', color: '#0F172A', marginBottom: 15 },
  descriptionText: { fontFamily: 'Prompt_400Regular', color: '#475569', fontSize: 14, lineHeight: 24, marginBottom: 20 },
  
  adminPickCard: { width: width * 0.6, backgroundColor: '#FFF', borderRadius: 16, marginRight: 15, elevation: 3, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 8, overflow: 'hidden', marginBottom: 10 },
  adminPickImage: { width: '100%', height: 120 },
  adminPickInfo: { padding: 12 },
  adminPickTitle: { fontFamily: 'Prompt_700Bold', fontSize: 14, color: '#0F172A', marginBottom: 4 },
  adminPickDesc: { fontFamily: 'Prompt_400Regular', fontSize: 12, color: '#64748B', lineHeight: 18 },

  reviewForm: { backgroundColor: '#F8FAFC', padding: 20, borderRadius: 16, marginBottom: 20, borderWidth: 1, borderColor: '#F1F5F9' },
  reviewFormTitle: { fontFamily: 'Prompt_700Bold', fontSize: 14, color: '#0F172A', marginBottom: 10 },
  reviewInput: { backgroundColor: '#FFF', borderRadius: 12, padding: 15, fontFamily: 'Prompt_400Regular', fontSize: 14, minHeight: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 15 },
  submitReviewBtn: { backgroundColor: '#FF385C', borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  submitReviewText: { fontFamily: 'Prompt_700Bold', color: '#FFF', fontSize: 14 },
  
  reviewItem: { borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 15, marginBottom: 15 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  reviewAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#1E1B4B', justifyContent: 'center', alignItems: 'center' },
  reviewUser: { fontFamily: 'Prompt_700Bold', color: '#0F172A', fontSize: 14 },
  reviewDate: { fontFamily: 'Prompt_400Regular', color: '#94A3B8', fontSize: 11 },
  reviewComment: { fontFamily: 'Prompt_400Regular', color: '#475569', fontSize: 14, lineHeight: 22 },

  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFF', padding: 20, paddingBottom: Platform.OS === 'ios' ? 30 : 20, borderTopWidth: 1, borderTopColor: '#F1F5F9', elevation: 15 },
  mapButton: { flexDirection: 'row', height: 55, borderRadius: 16, backgroundColor: '#1E1B4B', justifyContent: 'center', alignItems: 'center', elevation: 4 },
  mapButtonText: { fontFamily: 'Prompt_700Bold', color: '#FFF', fontSize: 16, marginLeft: 8 },
});